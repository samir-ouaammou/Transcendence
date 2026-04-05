"use client";

import { io, Socket } from "socket.io-client";
import { useEffect, useState } from "react";

let globalSocket: Socket | null = null;
let currentAuthUserId: string | null = null;

export default function useSocket(currentUserId?: string) {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!currentUserId) return;
    
    // If socket exists but was created with different userId, disconnect and recreate
    if (globalSocket && currentAuthUserId && currentAuthUserId !== currentUserId) {
      globalSocket.disconnect();
      globalSocket = null;
      currentAuthUserId = null;
    }
    
    if (!globalSocket) {
      globalSocket = io("http://localhost:3000", {
        auth: {
          userId: currentUserId,
        },
      });
      currentAuthUserId = currentUserId;
      
      // When socket connects/reconnects, join user room and request online users
      globalSocket.on("connect", () => {
        if (currentUserId) {
          globalSocket?.emit("joinUserRoom", currentUserId);
          globalSocket?.emit("getOnlineUsers");
        }
      });
    }

    // Always join user room when useSocket is called with a userId
    if (currentUserId && globalSocket) {
      globalSocket.emit("joinUserRoom", currentUserId);
      
      // If already connected, request online users immediately
      if (globalSocket.connected) {
        globalSocket.emit("getOnlineUsers");
      }
    }

    setSocket(globalSocket);

    // Handle browser/tab close - set user offline
    const handleBeforeUnload = () => {
      if (globalSocket && currentUserId) {
        // Use sendBeacon for reliable delivery on page unload
        navigator.sendBeacon(
          `/api/auth/UpdateState/${currentUserId}`,
          JSON.stringify({ content: false })
        );
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [currentUserId]);

  return socket;
}
