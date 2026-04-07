import { createServer } from "http";
import next from "next";
import { Server } from "socket.io";

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handler = app.getRequestHandler();

// Track connected users by their socket
const connectedUsers = new Map(); // Map<userId, Set<socketId>>

// Helper to get all online user IDs
function getOnlineUserIds() {
	return Array.from(connectedUsers.keys());
}

app.prepare().then(async () => {
const port = Number(process.env.PORT) || 3000;

	const httpServer = createServer(handler);
	const io = new Server(httpServer, {
		cors: {
			origin: "*",
			methods: ["GET", "POST"]
		},
		// Ensure proper transport fallback
		transports: ['websocket', 'polling'],
	});

	// Reset all users to offline on server startup via API call
	httpServer.once("listening", async () => {
		try {
			const res = await fetch(`http://localhost:${port}/api/auth/resetAllOnlineStatus`, {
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
			
			// IMPORTANT: Automatically join user to their own room for receiving notifications
			socket.join(userId);
			console.log(`User ${userId} connected and joined their room. Socket: ${socket.id}. Total online users:`, getOnlineUserIds());

			// Send the list of currently online users to the newly connected client
			socket.emit("onlineUsers", getOnlineUserIds());

			// Only emit online if this is the first connection for this user
			if (connectedUsers.get(userId).size === 1) {
				// Broadcast to all OTHER clients that this user is now online
				socket.broadcast.emit("UserOnline", userId);
			}
		}

		socket.on("joinUserRoom", (roomUserId) => {
			socket.join(roomUserId);
			console.log(`Socket ${socket.id} manually joined room: ${roomUserId}`);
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
			
			console.log(`=== NEW MESSAGE ===`);
			console.log(`conversationId: ${conversationId}`);
			console.log(`senderId: ${senderId}`);
			console.log(`receiverId: ${receiverId}`);
			
			// Check rooms
			const receiverRoom = io.sockets.adapter.rooms.get(receiverId);
			const senderRoom = io.sockets.adapter.rooms.get(senderId);
			const convRoom = io.sockets.adapter.rooms.get(conversationId);
			console.log(`Receiver room has ${receiverRoom ? receiverRoom.size : 0} sockets`);
			console.log(`Sender room has ${senderRoom ? senderRoom.size : 0} sockets`);
			console.log(`Conversation room has ${convRoom ? convRoom.size : 0} sockets`);

			// Emit sidebar update to receiver
			io.to(receiverId).emit("sidebarMessage", {
				message,
				conversationId,
				senderId,
			});

			// Also emit sidebar update to sender (for their own sidebar to update)
			io.to(senderId).emit("sidebarMessage", {
				message,
				conversationId,
				senderId,
			});

			// Emit to conversation room for the chat window (receiver will get this)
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

						///// Notification Part
		// should handle pinLink later do not forget

		// like notification
		socket.on("sendLike", (PinOwnerId , currentUser, pinImage) =>
			{
				console.log(`=== LIKE NOTIFICATION ===`);
				console.log(`From socket: ${socket.id}`);
				console.log(`PinOwnerId (target room): ${PinOwnerId}`);
				console.log(`Sender: ${currentUser?.userName || 'unknown'}`);
				
				// Check if target user is in a room
				const targetRoom = io.sockets.adapter.rooms.get(PinOwnerId);
				console.log(`Target room "${PinOwnerId}" has ${targetRoom ? targetRoom.size : 0} sockets`);
				
				io.to(PinOwnerId).emit("addLikeNotification", currentUser, pinImage);
				console.log(`Emitted addLikeNotification to room: ${PinOwnerId}`);
			})
	
			// comment notification
			socket.on("sendComment", (PinOwnerId, currentUser, pinImage, commentaire) =>
			{
				console.log(`=== COMMENT NOTIFICATION ===`);
				console.log(`From socket: ${socket.id}`);
				console.log(`PinOwnerId (target room): ${PinOwnerId}`);
				console.log(`Sender: ${currentUser?.userName || 'unknown'}`);
				
				const targetRoom = io.sockets.adapter.rooms.get(PinOwnerId);
				console.log(`Target room "${PinOwnerId}" has ${targetRoom ? targetRoom.size : 0} sockets`);
				
				io.to(PinOwnerId).emit("addcommentNotification", currentUser, pinImage, commentaire);
				console.log(`Emitted addcommentNotification to room: ${PinOwnerId}`);
			})
	
		// friend Request notification
		socket.on("sendFriendRequest", (currentUser, requestReceiverId, friendshipId) =>
		{
			console.log(`=== FRIEND REQUEST NOTIFICATION ===`);
			console.log(`From socket: ${socket.id}`);
			console.log(`requestReceiverId (target room): ${requestReceiverId}`);
			
			if (!requestReceiverId)
			{
				console.error("Missing requestReceiverId for sendFriendRequest");
				return;
			}
			
			const targetRoom = io.sockets.adapter.rooms.get(requestReceiverId);
			console.log(`Target room "${requestReceiverId}" has ${targetRoom ? targetRoom.size : 0} sockets`);
			
			io.to(requestReceiverId).emit("FriendRequestNotification", currentUser, friendshipId);
			console.log(`Emitted FriendRequestNotification to room: ${requestReceiverId}`);
		});
	
			// new friend notification after clicking accept
			socket.on("newFriendRequest", ({ notifReceiver, sender }) =>
			{
				console.log(`=== NEW FRIEND NOTIFICATION ===`);
				console.log(`notifReceiver: ${notifReceiver}`);
				
				const targetRoom = io.sockets.adapter.rooms.get(notifReceiver);
				console.log(`Target room "${notifReceiver}" has ${targetRoom ? targetRoom.size : 0} sockets`);
				
				io.to(notifReceiver).emit("NewFriendNotification", sender);
			});
	
			// follow notification
			socket.on("followNotification", (followedId, follower ) =>
			{
				console.log(`=== FOLLOW NOTIFICATION ===`);
				console.log(`followedId (target room): ${followedId}`);
				console.log(`follower: ${JSON.stringify(follower)}`);
	
				if (!followedId) {
					console.error("Missing followedId for followNotification");
					return;
				}
				
				const targetRoom = io.sockets.adapter.rooms.get(followedId);
				console.log(`Target room "${followedId}" has ${targetRoom ? targetRoom.size : 0} sockets`);
	
				io.to(followedId).emit("followNotification", follower);
				console.log(`Emitted followNotification to room: ${followedId}`);
			});
	
			// unfollow notification
			socket.on("unfollowNotification", (unfollowedId, unfollower) =>
			{
				console.log(`=== UNFOLLOW NOTIFICATION ===`);
				console.log(`unfollowedId: ${unfollowedId}`);
				
				const targetRoom = io.sockets.adapter.rooms.get(unfollowedId);
				console.log(`Target room "${unfollowedId}" has ${targetRoom ? targetRoom.size : 0} sockets`);
				
				io.to(unfollowedId).emit("unfollowNotification", unfollower);
			});
			// 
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
	httpServer.listen(port, () => {
		console.log(`Server running on http://localhost:${port}`);
	});
});
