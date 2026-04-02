"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import useSocket from "@/lib/socket";

export default function SocketProvider({ children,}: { children: React.ReactNode;})
{
	const { data: session, status } = useSession();
	const [userId, setUserId] = useState<string | undefined>();

	useEffect(() => {
		
		if (status === "authenticated" && session?.user?.id)
		{
			setUserId(session.user.id);
		} else if (status === "unauthenticated")
		{
		setUserId(undefined);
		}
	}, [session, status]);

	const socket = useSocket(userId);

	useEffect(() => {
		if (!socket || !userId)
			return;

		const handleUserOnline = (onlineUserId: string) => {
		fetch(`/api/auth/UpdateState/${onlineUserId}`, {
			method: "PATCH",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({ content: true }),
		});
		};

    const handleUserOffline = (offlineUserId: string) => {
      fetch(`/api/auth/UpdateState/${offlineUserId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ content: false }),
      });
    };

    socket.on("UserOnline", handleUserOnline);
    socket.on("UserOffline", handleUserOffline);

    return () => {
      socket.off("UserOnline", handleUserOnline);
      socket.off("UserOffline", handleUserOffline);
    };
  }, [socket, userId]);

  return <>{children}</>;
}
