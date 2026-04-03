import { createServer } from "http";
import next from "next";
import { Server } from "socket.io";

const app = next({ dev: true });
const handler = app.getRequestHandler();

// Track connected users by their socket
const connectedUsers = new Map(); // Map<userId, Set<socketId>>

// Helper to get all online user IDs
function getOnlineUserIds() {
	return Array.from(connectedUsers.keys());
}

app.prepare().then(async () => {

	const httpServer = createServer(handler);
	const io = new Server(httpServer);

	// Reset all users to offline on server startup via API call
	httpServer.once("listening", async () => {
		try {
			const res = await fetch("http://localhost:3000/api/auth/resetAllOnlineStatus", {
				method: "POST"
			});
			if (res.ok) {
				console.log("All users set to offline on server startup");
			}
		} catch (error) {
			// Server might not be ready yet, that's ok
			console.log("Will reset online status when users connect");
		}
	});

	io.on("connection", (socket) =>
	{
		console.log(" New user connected:", socket.id);
		
		const userId = socket.handshake.auth.userId;

		if (userId)
		{
			// Track this socket for the user
			if (!connectedUsers.has(userId)) {
				connectedUsers.set(userId, new Set());
			}
			connectedUsers.get(userId).add(socket.id);
			
			console.log(`User ${userId} connected. Total online users:`, getOnlineUserIds());

			// Send the list of currently online users to the newly connected client
			socket.emit("onlineUsers", getOnlineUserIds());

			// Only emit online if this is the first connection for this user
			if (connectedUsers.get(userId).size === 1) {
				// Broadcast to all OTHER clients that this user is now online
				socket.broadcast.emit("UserOnline", userId);
			}
		}

		socket.on("joinUserRoom", (userId) => {
	    	socket.join(userId);
    	});

		// Client can request current online users list
		socket.on("getOnlineUsers", () => {
			const onlineIds = getOnlineUserIds();
			console.log("getOnlineUsers requested, returning:", onlineIds);
			socket.emit("onlineUsers", onlineIds);
		});
		
		socket.on("joinRoom", (conversationId) => {
			socket.join(conversationId);
		});

		socket.on("sendMessage", (data) =>
		{
			const { conversationId, message, senderId, receiverId } = data;

			io.to(receiverId).emit("sidebarMessage", {
				message,
				conversationId,
				senderId,
			});

			io.to(conversationId).emit("receiveMessage", {
				message,
				conversationId,
				senderId,
			});
			
		});

		socket.on("messagesRead", (conversationId) => {
			io.to(conversationId).emit("messagesRead", conversationId);
		});

		socket.on("disconnect", () =>
		{
			if (userId)
			{
				// Remove this socket from user's connections
				const userSockets = connectedUsers.get(userId);
				if (userSockets) {
					userSockets.delete(socket.id);
					
					// Only emit offline if user has no more connections
					if (userSockets.size === 0) {
						connectedUsers.delete(userId);
						console.log(`user ${userId} has been disconnected`);
						io.emit("UserOffline", userId);
					}
				}
			}
		});
	});

	httpServer.listen(3000, () => {
		console.log("Server running on http://localhost:3000");
	});
});