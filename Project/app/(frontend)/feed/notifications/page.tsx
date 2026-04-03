"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, UserCheck, Check, X, Bell } from "lucide-react";

interface Notification {
  id: string;
  type: "FRIEND_REQUEST" | "FRIEND_ACCEPTED" | "NEW_FOLLOWER" | "LIKE" | "COMMENT";
  read: boolean;
  createdAt: string;
  friendshipId?: string;
  fromUser: {
    id: string;
    username: string;
    name: string;
    image?: string;
  };
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchNotifications();
  }, []);

  async function fetchNotifications() {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setLoading(false);
    }
  }

  async function markAsRead(notificationIds: string[]) {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationIds }),
    });
  }

  async function markAllAsRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  async function handleAcceptFriend(notification: Notification) {
    if (!notification.friendshipId) return;

    try {
      const res = await fetch("/api/friends/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendshipId: notification.friendshipId }),
      });

      if (res.ok) {
        // Update local state
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notification.id ? { ...n, read: true } : n
          )
        );
        // Refresh notifications
        fetchNotifications();
      }
    } catch (error) {
      console.error("Failed to accept friend request:", error);
    }
  }

  async function handleDeclineFriend(notification: Notification) {
    if (!notification.friendshipId) return;

    try {
      // Delete the friend request
      await fetch("/api/friends/request", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: notification.fromUser.id }),
      });

      // Delete the notification
      await fetch("/api/notifications", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId: notification.id }),
      });

      // Remove from local state
      setNotifications((prev) => prev.filter((n) => n.id !== notification.id));
    } catch (error) {
      console.error("Failed to decline friend request:", error);
    }
  }

  function getNotificationIcon(type: string) {
    switch (type) {
      case "FRIEND_REQUEST":
        return <UserPlus size={20} className="text-blue-500" />;
      case "FRIEND_ACCEPTED":
        return <UserCheck size={20} className="text-green-500" />;
      default:
        return <Bell size={20} className="text-gray-500" />;
    }
  }

  function getNotificationMessage(notification: Notification) {
    const username = notification.fromUser.username || notification.fromUser.name || "Someone";
    switch (notification.type) {
      case "FRIEND_REQUEST":
        return <><strong>{username}</strong> sent you a friend request</>;
      case "FRIEND_ACCEPTED":
        return <><strong>{username}</strong> accepted your friend request</>;
      case "NEW_FOLLOWER":
        return <><strong>{username}</strong> started following you</>;
      default:
        return "New notification";
    }
  }

  function formatTime(dateString: string) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  }

  if (loading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Notifications</h1>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-gray-100 rounded-xl p-4 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-200 rounded-full" />
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-gray-200 rounded w-1/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Notifications</h1>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-12">
          <Bell size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`rounded-xl p-4 border transition-colors ${
                notification.read
                  ? "bg-white border-gray-200"
                  : "bg-blue-50 border-blue-200"
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div
                  className="relative cursor-pointer"
                  onClick={() => router.push(`/feed/profile/${notification.fromUser.id}`)}
                >
                  <img
                    src={notification.fromUser.image || "/default.png"}
                    alt={notification.fromUser.username || "User"}
                    className="w-12 h-12 rounded-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "/default.png";
                    }}
                  />
                  <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5">
                    {getNotificationIcon(notification.type)}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800">
                    {getNotificationMessage(notification)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatTime(notification.createdAt)}
                  </p>

                  {/* Action buttons for friend requests */}
                  {notification.type === "FRIEND_REQUEST" && !notification.read && (
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => handleAcceptFriend(notification)}
                        className="flex items-center gap-1 px-4 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-full hover:bg-blue-700 transition-colors"
                      >
                        <Check size={16} />
                        Accept
                      </button>
                      <button
                        onClick={() => handleDeclineFriend(notification)}
                        className="flex items-center gap-1 px-4 py-1.5 bg-gray-200 text-gray-700 text-sm font-medium rounded-full hover:bg-gray-300 transition-colors"
                      >
                        <X size={16} />
                        Decline
                      </button>
                    </div>
                  )}
                </div>

                {/* Unread indicator */}
                {!notification.read && (
                  <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
