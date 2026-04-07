"use client";

import { useEffect, useState } from "react";
import useSocket from "@/lib/socket";

export default function SocketProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [userId, setUserId] = useState<string | undefined>();

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const user = await res.json();
          if (user?.id) {
            setUserId(user.id);
          } else {
            setUserId(undefined);
          }
        } else {
          setUserId(undefined);
        }
      } catch {
        setUserId(undefined);
      }
    }
    checkAuth();
  }, []);

  const socket = useSocket(userId);

  useEffect(() => {
    if (!socket || !userId) return;

    const setUserOnline = () => {
      fetch(`/api/auth/UpdateState/${userId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ content: true }),
      });
    };

    const setUserOffline = () => {
      fetch(`/api/auth/UpdateState/${userId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ content: false }),
      });
    };

    if (socket.connected) {
      setUserOnline();
    }

    socket.on("connect", setUserOnline);
    socket.on("disconnect", setUserOffline);

    const handleUserOnline = (onlineUserId: string) => {
      if (onlineUserId !== userId) {
        fetch(`/api/auth/UpdateState/${onlineUserId}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ content: true }),
        });
      }
    };

    const handleUserOffline = (offlineUserId: string) => {
      if (offlineUserId !== userId) {
        fetch(`/api/auth/UpdateState/${offlineUserId}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ content: false }),
        });
      }
    };

    socket.on("UserOnline", handleUserOnline);
    socket.on("UserOffline", handleUserOffline);

    return () => {
      socket.off("connect", setUserOnline);
      socket.off("disconnect", setUserOffline);
      socket.off("UserOnline", handleUserOnline);
      socket.off("UserOffline", handleUserOffline);
    };
  }, [socket, userId]);

  return <>{children}</>;
}
