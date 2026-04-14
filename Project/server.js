import { createServer } from "http";
import { createRequire } from "module";
import next from "next";
import { Server } from "socket.io";
import winston from "winston";

const require = createRequire(import.meta.url);
const { LogstashTransport: WinstonLogstash } = require("winston-logstash-transport");

const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
    new WinstonLogstash({
      port: 5044,
      host: process.env.LOGSTASH_HOST || "logstash",
    }),
  ],
});

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handler = app.getRequestHandler();
const connectedUsers = new Map();

function getOnlineUserIds() {
  return Array.from(connectedUsers.keys());
}

app.prepare().then(async () => {
  const port = Number(process.env.PORT) || 3000;
  const httpServer = createServer(handler);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
    transports: ["websocket", "polling"],
  });

  httpServer.once("listening", async () => {
    try {
      const res = await fetch(
        `http://localhost:${port}/api/auth/resetAllOnlineStatus`,
        { method: "POST" }
      );
      if (res.ok) {
        logger.info("All users set to offline on server startup");
      }
    } catch (error) {
      logger.warn("Will reset online status when users connect", { error: error.message });
    }
  });

  io.on("connection", (socket) => {
    logger.info("New user connected", { socketId: socket.id });
    const userId = socket.handshake.auth.userId;

    if (userId) {
      if (!connectedUsers.has(userId)) {
        connectedUsers.set(userId, new Set());
      }
      connectedUsers.get(userId).add(socket.id);
      socket.join(userId);
      logger.info("User connected and joined room", {
        userId,
        socketId: socket.id,
        totalOnline: getOnlineUserIds().length,
      });
      socket.emit("onlineUsers", getOnlineUserIds());
      if (connectedUsers.get(userId).size === 1) {
        socket.broadcast.emit("UserOnline", userId);
      }
    }

    socket.on("joinUserRoom", (roomUserId) => {
      socket.join(roomUserId);
      logger.info("Socket joined room manually", { socketId: socket.id, roomUserId });
    });

    socket.on("getOnlineUsers", () => {
      const onlineIds = getOnlineUserIds();
      logger.info("getOnlineUsers requested", { count: onlineIds.length });
      socket.emit("onlineUsers", onlineIds);
    });

    socket.on("joinRoom", (conversationId) => {
      socket.join(conversationId);
    });

    socket.on("sendMessage", (data) => {
      const { conversationId, message, senderId, receiverId } = data;
      const receiverRoom = io.sockets.adapter.rooms.get(receiverId);
      const senderRoom   = io.sockets.adapter.rooms.get(senderId);
      const convRoom     = io.sockets.adapter.rooms.get(conversationId);
      logger.info("New message", {
        conversationId,
        senderId,
        receiverId,
        receiverSockets: receiverRoom ? receiverRoom.size : 0,
        senderSockets:   senderRoom   ? senderRoom.size   : 0,
        convSockets:     convRoom     ? convRoom.size      : 0,
      });
      io.to(receiverId).emit("sidebarMessage", { message, conversationId, senderId });
      io.to(senderId).emit("sidebarMessage", { message, conversationId, senderId });
      io.to(conversationId).emit("receiveMessage", { message, conversationId, senderId });
      logger.info("Message events emitted", { conversationId });
    });

    socket.on("messagesRead", (conversationId) => {
      io.to(conversationId).emit("messagesRead", conversationId);
    });

    socket.on("sendLike", (PinOwnerId, currentUser, pinImage) => {
      const targetRoom = io.sockets.adapter.rooms.get(PinOwnerId);
      logger.info("Like notification", {
        socketId: socket.id,
        PinOwnerId,
        sender: currentUser?.userName || "unknown",
        targetSockets: targetRoom ? targetRoom.size : 0,
      });
      io.to(PinOwnerId).emit("addLikeNotification", currentUser, pinImage);
    });

    socket.on("sendComment", (PinOwnerId, currentUser, pinImage, commentaire) => {
      const targetRoom = io.sockets.adapter.rooms.get(PinOwnerId);
      logger.info("Comment notification", {
        socketId: socket.id,
        PinOwnerId,
        sender: currentUser?.userName || "unknown",
        targetSockets: targetRoom ? targetRoom.size : 0,
      });
      io.to(PinOwnerId).emit("addcommentNotification", currentUser, pinImage, commentaire);
    });

    socket.on("sendFriendRequest", (currentUser, requestReceiverId, friendshipId) => {
      if (!requestReceiverId) {
        logger.error("Missing requestReceiverId for sendFriendRequest", { socketId: socket.id });
        return;
      }
      const targetRoom = io.sockets.adapter.rooms.get(requestReceiverId);
      logger.info("Friend request notification", {
        socketId: socket.id,
        requestReceiverId,
        friendshipId,
        targetSockets: targetRoom ? targetRoom.size : 0,
      });
      io.to(requestReceiverId).emit("FriendRequestNotification", currentUser, friendshipId);
    });

    socket.on("newFriendRequest", ({ notifReceiver, sender }) => {
      const targetRoom = io.sockets.adapter.rooms.get(notifReceiver);
      logger.info("New friend notification", {
        notifReceiver,
        targetSockets: targetRoom ? targetRoom.size : 0,
      });
      io.to(notifReceiver).emit("NewFriendNotification", sender);
    });

    socket.on("followNotification", (followedId, follower) => {
      if (!followedId) {
        logger.error("Missing followedId for followNotification");
        return;
      }
      const targetRoom = io.sockets.adapter.rooms.get(followedId);
      logger.info("Follow notification", {
        followedId,
        follower: JSON.stringify(follower),
        targetSockets: targetRoom ? targetRoom.size : 0,
      });
      io.to(followedId).emit("followNotification", follower);
    });

    socket.on("unfollowNotification", (unfollowedId, unfollower) => {
      const targetRoom = io.sockets.adapter.rooms.get(unfollowedId);
      logger.info("Unfollow notification", {
        unfollowedId,
        targetSockets: targetRoom ? targetRoom.size : 0,
      });
      io.to(unfollowedId).emit("unfollowNotification", unfollower);
    });

    socket.on("disconnect", () => {
      if (userId) {
        const userSockets = connectedUsers.get(userId);
        if (userSockets) {
          userSockets.delete(socket.id);
          if (userSockets.size === 0) {
            connectedUsers.delete(userId);
            logger.info("User disconnected", { userId });
            io.emit("UserOffline", userId);
          }
        }
      }
    });
  });

  httpServer.listen(port, () => {
    logger.info(`Server running on http://localhost:${port}`);
  });
});