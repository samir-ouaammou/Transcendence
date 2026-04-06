"use client";

import { useEffect, useState, useRef } from "react";
import useSocket from "@/lib/socket";
import { fetchCurrentUser, CurrentUser } from "@/lib/client-user";
import { Notification, NotificationType } from "@/lib/types";

// Database notification type (from API)
interface DBNotification {
    id: string;
    type: NotificationType;
    read: boolean;
    createdAt: string;
    userId: string;
    fromUserId: string;
    friendshipId?: string | null;
    pinId?: string | null;
    fromUser: {
        id: string;
        username: string | null;
        name: string | null;
        image: string | null;
    };
    pin?: {
        id: string;
        imageUrl: string;
    } | null;
}

export default function Notifications() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null); // Track which notification is being acted on

    useEffect(() => {
        async function loadCurrentUser() {
            const user = await fetchCurrentUser();
            setCurrentUser(user);
        }
        void loadCurrentUser();
    }, []);

    const socket = useSocket(currentUser?.id);

    // Fetch persisted notifications from database
    useEffect(() => {
        async function fetchNotifications() {
            if (!currentUser) return;

            try {
                const res = await fetch("/api/notifications");
                if (res.ok) {
                    const data: DBNotification[] = await res.json();

                    // Transform database notifications to match our Notification type
                    const transformed: Notification[] = data.map((n) => ({
                        id: n.id,
                        Textcontent: getNotificationText(n.type),
                        Sender: {
                            userId: n.fromUser.id,
                            userName: n.fromUser.username || n.fromUser.name || "Someone",
                            userImage: n.fromUser.image || "",
                            userEmail: "",
                            userState: true,
                        },
                        PinImage: n.pin?.imageUrl || null,
                        fromUserId: n.fromUserId,
                        read: n.read,
                        type: n.type,
                        friendshipId: n.friendshipId,
                    }));

                    // Deduplicate by id before setting state (safety net)
                    const seen = new Set<string>();
                    const deduped = transformed.filter((n) => {
                        if (!n.id || seen.has(n.id)) return false;
                        seen.add(n.id);
                        return true;
                    });

                    setNotifications(deduped);

                    // Mark all notifications as read when user views the page
                    const hasUnread = data.some(n => !n.read);
                    if (hasUnread) {
                        await fetch("/api/notifications", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ markAll: true }),
                        });
                        // Update local state to reflect read status
                        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                    }
                }
            } catch (err) {
                console.error("Failed to fetch notifications", err);
            } finally {
                setLoading(false);
            }
        }

        fetchNotifications();
    }, [currentUser]);

    // Helper function to get notification text based on type
    function getNotificationText(type: NotificationType): string {
        switch (type) {
            case "LIKE":
                return "liked your post";
            case "COMMENT":
                return "commented on your post";
            case "FRIEND_REQUEST":
                return "sent you a friend request";
            case "FRIEND_ACCEPTED":
                return "is now your friend";
            case "NEW_FOLLOWER":
                return "started following you";
            case "NEW_UNFOLLOWER":
                return "unfollowed you";
            default:
                return "";
        }
    }

    // Handle accept friend request
    const handleAcceptFriendRequest = async (notification: Notification) => {
        if (!currentUser || !notification.fromUserId) return;

        const notifKey = notification.id || notification.fromUserId || '';
        setActionLoading(notifKey);

        try {
            const res = await fetch("/api/friends/accept", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                // Send fromUserId so the server can reliably find the friendship by user pair
                // (friendshipId in notifications can be stale/point to deleted records)
                body: JSON.stringify({ fromUserId: notification.fromUserId }),
            });

            // Even if the request is already accepted (200 OK from idempotent endpoint), we mark it accepted in the UI
            if (res.ok) {
                // Update notification to show as accepted
                setNotifications((prev) =>
                    prev.map((n) =>
                        (n.id === notification.id || n.fromUserId === notification.fromUserId)
                            ? { ...n, type: "FRIEND_ACCEPTED" as NotificationType, read: true }
                            : n
                    )
                );

                // Emit socket event to notify the requester
                if (socket) {
                    const senderData = {
                        userId: currentUser.id,
                        userName: currentUser.username || currentUser.name,
                        userImage: currentUser.image || "",
                        userEmail: "",
                        userState: true,
                    };
                    socket.emit("newFriendRequest", {
                        notifReceiver: notification.fromUserId,
                        sender: senderData,
                    });
                }
            } else {
                console.error("Accept failed:", res.status);
            }
        } catch (err) {
            console.error("Failed to accept friend request", err);
        } finally {
            setActionLoading(null);
        }
    };

    // Handle decline friend request
    const handleDeclineFriendRequest = async (notification: Notification) => {
        if (!notification.fromUserId) return;

        const notifKey = notification.id || notification.fromUserId || '';
        setActionLoading(notifKey);

        try {
            const res = await fetch("/api/friends/request", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: notification.fromUserId }),
            });

            if (res.ok) {
                // Remove notification from list (match by id or fromUserId)
                setNotifications((prev) =>
                    prev.filter((n) =>
                        n.id !== notification.id && n.fromUserId !== notification.fromUserId
                    )
                );
            }
        } catch (err) {
            console.error("Failed to decline friend request", err);
        } finally {
            setActionLoading(null);
        }
    };

    // Helper function to refresh notifications from database
    // Uses a ref to prevent duplicate fetches
    const isFetchingRef = useRef(false);

    const fetchNotificationsFromDB = async () => {
        // Prevent duplicate fetches
        if (isFetchingRef.current) return;
        isFetchingRef.current = true;

        try {
            const res = await fetch("/api/notifications");
            if (res.ok) {
                const data: DBNotification[] = await res.json();

                const transformed: Notification[] = data.map((n) => ({
                    id: n.id,
                    Textcontent: getNotificationText(n.type),
                    Sender: {
                        userId: n.fromUser.id,
                        userName: n.fromUser.username || n.fromUser.name || "Someone",
                        userImage: n.fromUser.image || "",
                        userEmail: "",
                        userState: true,
                    },
                    PinImage: n.pin?.imageUrl || null,
                    fromUserId: n.fromUserId,
                    read: n.read,
                    type: n.type,
                    friendshipId: n.friendshipId,
                }));

                // Deduplicate by id before setting state
                const seen = new Set<string>();
                const deduped = transformed.filter((n) => {
                    if (!n.id || seen.has(n.id)) return false;
                    seen.add(n.id);
                    return true;
                });
                setNotifications(deduped);
            }
        } catch (err) {
            console.error("Failed to fetch notifications", err);
        } finally {
            // Reset after a small delay to prevent rapid re-fetches
            setTimeout(() => {
                isFetchingRef.current = false;
            }, 500);
        }
    };


    // Real-time socket listeners
    // When the user is ON the notifications page, we should see new notifications appear in real-time
    useEffect(() => {
        if (!socket || !currentUser) return;

        // When a new notification arrives while on the page, re-fetch to get the latest
        // Use a debounced single fetch instead of per-event fetches
        let debounceTimer: ReturnType<typeof setTimeout> | null = null;

        const handleAnyNotification = (...args: any[]) => {
            console.log("Notification received:", args);
            if (debounceTimer) clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                fetchNotificationsFromDB();
            }, 300);
        };

        // Set up listeners
        socket.on("addLikeNotification", handleAnyNotification);
        socket.on("addcommentNotification", handleAnyNotification);
        socket.on("FriendRequestNotification", handleAnyNotification);
        socket.on("NewFriendNotification", handleAnyNotification);
        socket.on("followNotification", handleAnyNotification);
        socket.on("unfollowNotification", handleAnyNotification);

        // If socket reconnects, re-fetch notifications
        const handleReconnect = () => {
            console.log("Socket reconnected, refreshing notifications");
            fetchNotificationsFromDB();
        };
        socket.on("connect", handleReconnect);

        return () => {
            if (debounceTimer) clearTimeout(debounceTimer);
            socket.off("addLikeNotification", handleAnyNotification);
            socket.off("addcommentNotification", handleAnyNotification);
            socket.off("FriendRequestNotification", handleAnyNotification);
            socket.off("NewFriendNotification", handleAnyNotification);
            socket.off("followNotification", handleAnyNotification);
            socket.off("unfollowNotification", handleAnyNotification);
            socket.off("connect", handleReconnect);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [socket, currentUser]);


    // Mark all as read
    const markAllAsRead = async () => {
        try {
            const res = await fetch("/api/notifications", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ markAll: true }),
            });

            if (res.ok) {
                setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
            }
        } catch (err) {
            console.error("Failed to mark notifications as read", err);
        }
    };

    if (loading) {
        return (
            <div className="flex h-full items-center justify-center">
                <p className="text-gray-400">Loading notifications...</p>
            </div>
        );
    }

    return (
        <div className="flex h-full flex-col gap-2">
            {notifications.length > 0 && (
                <div className="flex justify-end mb-2">
                    <button
                        onClick={markAllAsRead}
                        className="text-sm text-blue-500 hover:text-blue-600 transition-colors"
                    >
                        Mark all as read
                    </button>
                </div>
            )}

            {notifications.length === 0 ? (
                <p className="text-sm text-gray-400">No notifications yet.</p>
            ) : (
                notifications.map((item, index) => (
                    <div key={item.id ?? index}>
                        {item.type === "LIKE" && (
                            <div className={`flex items-center justify-between rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow border cursor-pointer ${item.read ? 'bg-gray-50 border-gray-100' : 'bg-white border-blue-100'}`}>
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 font-semibold text-red-600 overflow-hidden">
                                        {item.Sender.userImage ? (
                                            <img src={item.Sender.userImage} alt="avatar" className="h-10 w-10 object-cover" />
                                        ) : (
                                            item.Sender.userName?.charAt(0).toUpperCase() ?? "S"
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-700">
                                        <span className="font-semibold text-gray-900">
                                            {item.Sender.userName ?? "Someone"}
                                        </span>{" "}
                                        liked your post
                                    </p>
                                </div>
                                {item.PinImage && (
                                    <img src={item.PinImage} alt="liked pin" className="h-14 w-14 rounded-lg border border-gray-200 object-cover" />
                                )}
                            </div>
                        )}

                        {item.type === "COMMENT" && (
                            <div className={`flex items-center justify-between rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow border cursor-pointer ${item.read ? 'bg-gray-50 border-gray-100' : 'bg-white border-blue-100'}`}>
                                <div className="flex max-w-[80%] items-start gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-semibold text-green-600 overflow-hidden">
                                        {item.Sender.userImage ? (
                                            <img src={item.Sender.userImage} alt="avatar" className="h-10 w-10 object-cover" />
                                        ) : (
                                            item.Sender.userName?.charAt(0).toUpperCase() ?? "S"
                                        )}
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="text-sm text-gray-700">
                                            <span className="font-semibold text-gray-900">
                                                {item.Sender.userName ?? "Someone"}
                                            </span>{" "}
                                            commented on your post
                                        </p>
                                        {item.Commentaire && (
                                            <p className="mt-1 rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-600">
                                                {item.Commentaire}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                {item.PinImage && (
                                    <img src={item.PinImage} alt="commented pin" className="h-14 w-14 rounded-lg border border-gray-200 object-cover" />
                                )}
                            </div>
                        )}

                        {item.type === "FRIEND_REQUEST" && (
                            <div className={`flex items-center justify-between rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow border cursor-pointer ${item.read ? 'bg-gray-50 border-gray-100' : 'bg-white border-blue-100'}`}>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-sm font-semibold text-purple-600 overflow-hidden">
                                        {item.Sender.userImage ? (
                                            <img src={item.Sender.userImage} alt="avatar" className="h-10 w-10 object-cover" />
                                        ) : (
                                            item.Sender.userName?.charAt(0).toUpperCase() ?? "S"
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-700">
                                        <span className="font-semibold text-gray-900">
                                            {item.Sender.userName ?? "Someone"}
                                        </span>{" "}
                                        sent you a friend request
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        className="rounded-lg bg-green-500 hover:bg-green-600 transition-colors px-3 py-1.5 text-sm font-medium text-white"
                                        onClick={() => handleAcceptFriendRequest(item)}
                                    >
                                        Accept
                                    </button>
                                    <button
                                        className="rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors px-3 py-1.5 text-sm font-medium text-gray-700"
                                        onClick={() => handleDeclineFriendRequest(item)}
                                    >
                                        Decline
                                    </button>
                                </div>
                            </div>
                        )}

                        {item.type === "FRIEND_ACCEPTED" && (
                            <div className={`flex items-center justify-between rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow border cursor-pointer ${item.read ? 'bg-gray-50 border-gray-100' : 'bg-white border-blue-100'}`}>
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600 overflow-hidden">
                                        {item.Sender.userImage ? (
                                            <img src={item.Sender.userImage} alt="avatar" className="h-10 w-10 object-cover" />
                                        ) : (
                                            item.Sender.userName?.charAt(0).toUpperCase() ?? "S"
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-700">
                                        <span className="font-semibold text-gray-900">
                                            {item.Sender.userName ?? "Someone"}
                                        </span>{" "}
                                        is now your friend
                                    </p>
                                </div>
                            </div>
                        )}

                        {item.type === "NEW_FOLLOWER" && (
                            <div className={`flex items-center justify-between rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow border cursor-pointer ${item.read ? 'bg-gray-50 border-gray-100' : 'bg-white border-blue-100'}`}>
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600 overflow-hidden">
                                        {item.Sender.userImage ? (
                                            <img src={item.Sender.userImage} alt="avatar" className="h-10 w-10 object-cover" />
                                        ) : (
                                            item.Sender.userName?.charAt(0).toUpperCase() ?? "S"
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-700">
                                        <span className="font-semibold text-gray-900">
                                            {item.Sender.userName ?? "Someone"}
                                        </span>{" "}
                                        started following you
                                    </p>
                                </div>
                            </div>
                        )}

                        {item.type === "NEW_UNFOLLOWER" && (
                            <div className={`flex items-center justify-between rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow border cursor-pointer ${item.read ? 'bg-gray-50 border-gray-100' : 'bg-white border-blue-100'}`}>
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 font-semibold text-gray-600 overflow-hidden">
                                        {item.Sender.userImage ? (
                                            <img src={item.Sender.userImage} alt="avatar" className="h-10 w-10 object-cover" />
                                        ) : (
                                            item.Sender.userName?.charAt(0).toUpperCase() ?? "S"
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-700">
                                        <span className="font-semibold text-gray-900">
                                            {item.Sender.userName ?? "Someone"}
                                        </span>{" "}
                                        unfollowed you
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                ))
            )}
        </div>
    );
}
