"use client";

import { io, Socket } from "socket.io-client";
import { useEffect, useState, useCallback } from "react";

let globalSocket: Socket | null = null;
let currentAuthUserId: string | null = null;

export default function useSocket(currentUserId?: string) {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!currentUserId) {
      console.log("[useSocket] No currentUserId provided, skipping socket setup");
      return;
    }
    
    console.log("[useSocket] Setting up socket for user:", currentUserId);
    
    // If socket exists but was created with different userId, disconnect and recreate
    if (globalSocket && currentAuthUserId && currentAuthUserId !== currentUserId) {
      console.log("[useSocket] Different user, disconnecting old socket");
      globalSocket.disconnect();
      globalSocket = null;
      currentAuthUserId = null;
    }
    
    if (!globalSocket) {
      const socketUrl = typeof window !== 'undefined' ? window.location.origin : "http://localhost:3000";
      console.log("[useSocket] Creating new socket connection to:", socketUrl);
      
      globalSocket = io(socketUrl, {
        auth: {
          userId: currentUserId,
        },
        // Enable reconnection with better settings
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        timeout: 20000,
        transports: ['websocket', 'polling'],
      });
      currentAuthUserId = currentUserId;
      
      // When socket connects/reconnects, join user room and request online users
      globalSocket.on("connect", () => {
        console.log("[useSocket] Socket connected! ID:", globalSocket?.id, "User:", currentAuthUserId);
        if (currentAuthUserId) {
          console.log("[useSocket] Emitting joinUserRoom for:", currentAuthUserId);
          globalSocket?.emit("joinUserRoom", currentAuthUserId);
          globalSocket?.emit("getOnlineUsers");
        }
      });

      // Handle reconnection
      globalSocket.on("reconnect", (attemptNumber) => {
        console.log("[useSocket] Socket reconnected after", attemptNumber, "attempts");
        if (currentAuthUserId) {
          globalSocket?.emit("joinUserRoom", currentAuthUserId);
          globalSocket?.emit("getOnlineUsers");
        }
      });

      globalSocket.on("disconnect", (reason) => {
        console.log("[useSocket] Socket disconnected:", reason);
      });

      globalSocket.on("connect_error", (error) => {
        console.error("[useSocket] Socket connection error:", error.message);
      });

      // Debug: Log all incoming events
      globalSocket.onAny((eventName, ...args) => {
        console.log("[useSocket] Received event:", eventName, args);
      });
    }

    // Always join user room when useSocket is called with a userId
    if (currentUserId && globalSocket) {
      console.log("[useSocket] Ensuring user is in room:", currentUserId, "Socket connected:", globalSocket.connected);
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

// Export a function to get socket instance (useful for checking connection status)
export function getSocketInstance(): Socket | null {
  return globalSocket;
}

// Export current user ID for debugging
export function getCurrentSocketUserId(): string | null {
  return currentAuthUserId;
}
