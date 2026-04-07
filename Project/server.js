import { createServer } from "http";
import next from "next";
import { Server } from "socket.io";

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
        {
          method: "POST",
        },
      );
      if (res.ok) {
        console.log("All users set to offline on server startup");
      }
    } catch (error) {
      console.log("Will reset online status when users connect");
    }
  });

  io.on("connection", (socket) => {
    console.log(" New user connected:", socket.id);

    const userId = socket.handshake.auth.userId;

    if (userId) {
      if (!connectedUsers.has(userId)) {
        connectedUsers.set(userId, new Set());
      }
      connectedUsers.get(userId).add(socket.id);

      socket.join(userId);
      console.log(
        `User ${userId} connected and joined their room. Socket: ${socket.id}. Total online users:`,
        getOnlineUserIds(),
      );

      socket.emit("onlineUsers", getOnlineUserIds());

      if (connectedUsers.get(userId).size === 1) {
        socket.broadcast.emit("UserOnline", userId);
      }
    }

    socket.on("joinUserRoom", (roomUserId) => {
      socket.join(roomUserId);
      console.log(`Socket ${socket.id} manually joined room: ${roomUserId}`);
    });

    socket.on("getOnlineUsers", () => {
      const onlineIds = getOnlineUserIds();
      console.log("getOnlineUsers requested, returning:", onlineIds);
      socket.emit("onlineUsers", onlineIds);
    });

    socket.on("joinRoom", (conversationId) => {
      socket.join(conversationId);
    });

    socket.on("sendMessage", (data) => {
      const { conversationId, message, senderId, receiverId } = data;

      console.log(`=== NEW MESSAGE ===`);
      console.log(`conversationId: ${conversationId}`);
      console.log(`senderId: ${senderId}`);
      console.log(`receiverId: ${receiverId}`);

      const receiverRoom = io.sockets.adapter.rooms.get(receiverId);
      const senderRoom = io.sockets.adapter.rooms.get(senderId);
      const convRoom = io.sockets.adapter.rooms.get(conversationId);
      console.log(
        `Receiver room has ${receiverRoom ? receiverRoom.size : 0} sockets`,
      );
      console.log(
        `Sender room has ${senderRoom ? senderRoom.size : 0} sockets`,
      );
      console.log(
        `Conversation room has ${convRoom ? convRoom.size : 0} sockets`,
      );

      io.to(receiverId).emit("sidebarMessage", {
        message,
        conversationId,
        senderId,
      });

      io.to(senderId).emit("sidebarMessage", {
        message,
        conversationId,
        senderId,
      });

      io.to(conversationId).emit("receiveMessage", {
        message,
        conversationId,
        senderId,
      });

      console.log(`Message events emitted`);
    });

    socket.on("messagesRead", (conversationId) => {
      io.to(conversationId).emit("messagesRead", conversationId);
    });

    socket.on("sendLike", (PinOwnerId, currentUser, pinImage) => {
      console.log(`=== LIKE NOTIFICATION ===`);
      console.log(`From socket: ${socket.id}`);
      console.log(`PinOwnerId (target room): ${PinOwnerId}`);
      console.log(`Sender: ${currentUser?.userName || "unknown"}`);

      const targetRoom = io.sockets.adapter.rooms.get(PinOwnerId);
      console.log(
        `Target room "${PinOwnerId}" has ${targetRoom ? targetRoom.size : 0} sockets`,
      );

      io.to(PinOwnerId).emit("addLikeNotification", currentUser, pinImage);
      console.log(`Emitted addLikeNotification to room: ${PinOwnerId}`);
    });

    socket.on(
      "sendComment",
      (PinOwnerId, currentUser, pinImage, commentaire) => {
        console.log(`=== COMMENT NOTIFICATION ===`);
        console.log(`From socket: ${socket.id}`);
        console.log(`PinOwnerId (target room): ${PinOwnerId}`);
        console.log(`Sender: ${currentUser?.userName || "unknown"}`);

        const targetRoom = io.sockets.adapter.rooms.get(PinOwnerId);
        console.log(
          `Target room "${PinOwnerId}" has ${targetRoom ? targetRoom.size : 0} sockets`,
        );

        io.to(PinOwnerId).emit(
          "addcommentNotification",
          currentUser,
          pinImage,
          commentaire,
        );
        console.log(`Emitted addcommentNotification to room: ${PinOwnerId}`);
      },
    );

    socket.on(
      "sendFriendRequest",
      (currentUser, requestReceiverId, friendshipId) => {
        console.log(`=== FRIEND REQUEST NOTIFICATION ===`);
        console.log(`From socket: ${socket.id}`);
        console.log(`requestReceiverId (target room): ${requestReceiverId}`);

        if (!requestReceiverId) {
          console.error("Missing requestReceiverId for sendFriendRequest");
          return;
        }

        const targetRoom = io.sockets.adapter.rooms.get(requestReceiverId);
        console.log(
          `Target room "${requestReceiverId}" has ${targetRoom ? targetRoom.size : 0} sockets`,
        );

        io.to(requestReceiverId).emit(
          "FriendRequestNotification",
          currentUser,
          friendshipId,
        );
        console.log(
          `Emitted FriendRequestNotification to room: ${requestReceiverId}`,
        );
      },
    );

    socket.on("newFriendRequest", ({ notifReceiver, sender }) => {
      console.log(`=== NEW FRIEND NOTIFICATION ===`);
      console.log(`notifReceiver: ${notifReceiver}`);

      const targetRoom = io.sockets.adapter.rooms.get(notifReceiver);
      console.log(
        `Target room "${notifReceiver}" has ${targetRoom ? targetRoom.size : 0} sockets`,
      );

      io.to(notifReceiver).emit("NewFriendNotification", sender);
    });

    socket.on("followNotification", (followedId, follower) => {
      console.log(`=== FOLLOW NOTIFICATION ===`);
      console.log(`followedId (target room): ${followedId}`);
      console.log(`follower: ${JSON.stringify(follower)}`);

      if (!followedId) {
        console.error("Missing followedId for followNotification");
        return;
      }

      const targetRoom = io.sockets.adapter.rooms.get(followedId);
      console.log(
        `Target room "${followedId}" has ${targetRoom ? targetRoom.size : 0} sockets`,
      );

      io.to(followedId).emit("followNotification", follower);
      console.log(`Emitted followNotification to room: ${followedId}`);
    });

    socket.on("unfollowNotification", (unfollowedId, unfollower) => {
      console.log(`=== UNFOLLOW NOTIFICATION ===`);
      console.log(`unfollowedId: ${unfollowedId}`);

      const targetRoom = io.sockets.adapter.rooms.get(unfollowedId);
      console.log(
        `Target room "${unfollowedId}" has ${targetRoom ? targetRoom.size : 0} sockets`,
      );

      io.to(unfollowedId).emit("unfollowNotification", unfollower);
    });

    socket.on("disconnect", () => {
      if (userId) {
        const userSockets = connectedUsers.get(userId);
        if (userSockets) {
          userSockets.delete(socket.id);

          if (userSockets.size === 0) {
            connectedUsers.delete(userId);
            console.log(`user ${userId} has been disconnected`);
            io.emit("UserOffline", userId);
          }
        }
      }
    });
  });
  httpServer.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
});
