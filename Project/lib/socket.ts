"use client";

import { io, Socket } from "socket.io-client";
import { useEffect, useState } from "react";

let globalSocket: Socket | null = null;

export default function useSocket(currentUserId?: string) {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!currentUserId) return;
    
    if (!globalSocket) {
      globalSocket = io("http://localhost:3000", {
        auth: {
          userId: currentUserId,
        },
      });
    }

    if (currentUserId && globalSocket) {
      globalSocket.emit("joinUserRoom", currentUserId);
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
