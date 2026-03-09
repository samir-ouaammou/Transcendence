"use client";


import { io, Socket } from "socket.io-client";
import { useEffect, useState } from "react";

let globalSocket: Socket | null = null;

export default function useSocket(currentUserId?: string) {
    const [socket, setSocket] = useState<Socket | null>(null);

    useEffect(() => {
		if (!currentUserId)
			return ;
        if (!globalSocket) {
            globalSocket = io("http://localhost:3000", 
            {
                auth : {
					userId : currentUserId
				}
            });
        }

        if (currentUserId && globalSocket) {
            globalSocket.emit("joinUserRoom", currentUserId);
        }

        setSocket(globalSocket);
    }, [currentUserId]);

    return socket;
}

