import { createServer } from "http";
import next from "next";
import { Server } from "socket.io";

const app = next({ dev: true });
const handler = app.getRequestHandler();

app.prepare().then(() => {

	const httpServer = createServer(handler);
	const io = new Server(httpServer);

	io.on("connection", (socket) =>
	{
		console.log(" New user connected:", socket.id);
		
		const userId = socket.handshake.auth.userId;

		if (userId)
		{
			io.emit("UserOnline", userId);
		}

		socket.on("joinUserRoom", (userId) => {
	    	socket.join(userId);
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
				console.log(`user ${userId} has been disconnect`);
				io.emit("UserOffline", userId);
			}
		});
	});

	httpServer.listen(3000, () => {
		console.log("Server running on http://localhost:3000");
	});
});