"use client";

import { useEffect, useState } from "react";
import { fetchCurrentUser, CurrentUser } from "@/lib/client-user";
import useSocket from "@/lib/socket";
type FriendStatus = "none" | "pending" | "accepted";

interface Relationship {
  isFollowing: boolean;
  friendStatus: FriendStatus;
  requestType: "sent" | "received" | null;
  friendshipId?: string | null;
}

export function renderButtons({
  relationship,
  fetching,
  actionLoading,
  onFollowToggle,
  onFriendAction,
  profileId,
  currentUser,
  socket,
}: {
  relationship: Relationship | null;
  fetching: boolean;
  actionLoading: boolean;
  onFollowToggle: () => void;
  onFriendAction: () => void;
  profileId: string;
  currentUser?: CurrentUser | null;
  socket?: ReturnType<typeof useSocket>;
}) {
  if (fetching) {
    return (
      <div className="flex gap-10 mt-10 text-center opacity-70">
        Loading ...
      </div>
    );
  }

  if (!relationship) {
    return (
      <div className="flex gap-10 mt-10 text-center text-red-600">
        Could not load follow/friend status
      </div>
    );
  }

  const followText = relationship.isFollowing ? "Following" : "Follow";
  const friendText = (() => {
    if (relationship.friendStatus === "accepted") return "Friends ✓";
    if (relationship.friendStatus === "pending") {
      if (relationship.requestType === "sent") {
        return "Request Sent";
      }
      if (relationship.requestType === "received") return "Accept Request";
    }
    return "Add Friend";
  })();

  const isDisabled = actionLoading;

  return (
    <div className="flex gap-10 mt-10 text-center">
      <button
        onClick={onFollowToggle}
        disabled={isDisabled}
        className={`
          border rounded-xl w-32 h-8 flex items-center justify-center font-medium transition
          ${
            relationship.isFollowing
              ? "bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100"
              : "bg-gray-100 border-gray-300 hover:bg-gray-200"
          }
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        {followText}
      </button>

      <button
        onClick={onFriendAction}
        disabled={isDisabled}
        className={`
          border rounded-xl w-32 h-8 flex items-center justify-center font-medium transition
          ${
            relationship.friendStatus === "accepted"
              ? "bg-blue-50 border-blue-300 text-blue-800 hover:bg-blue-100"
              : relationship.friendStatus === "pending"
                ? "bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100"
                : "bg-gray-100 border-gray-300 hover:bg-gray-200"
          }
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        {friendText}
      </button>
    </div>
  );
}

export async function handleFollowToggle(
  relationship: Relationship | null,
  setRelationship: React.Dispatch<React.SetStateAction<Relationship | null>>,
  setActionLoading: React.Dispatch<React.SetStateAction<boolean>>,
  profileId: string,
  currentUser?: CurrentUser | null,
  socket?: ReturnType<typeof useSocket>,
) {
  if (!relationship) return;

  const willFollow = !relationship.isFollowing;
  const method = willFollow ? "POST" : "DELETE";

  setActionLoading(true);

  try {
    const res = await fetch("/api/friends/follow", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: profileId }),
    });

    if (res.ok) {
      if (willFollow) {
        setRelationship((prev) =>
          prev ? { ...prev, isFollowing: true } : null,
        );
        if (socket && currentUser) {
          const senderData = {
            userId: currentUser.id,
            userName: currentUser.username || currentUser.name,
            userImage: currentUser.image || "",
            userEmail: "",
            userState: true,
          };
          socket.emit("followNotification", profileId, senderData);
        }
      } else {
        if (socket && currentUser && relationship.isFollowing === true) {
          const senderData = {
            userId: currentUser.id,
            userName: currentUser.username || currentUser.name,
            userImage: currentUser.image || "",
            userEmail: "",
            userState: true,
          };
          socket.emit("unfollowNotification", profileId, senderData);
        }

        setRelationship((prev) =>
          prev
            ? {
                ...prev,
                isFollowing: false,
                friendStatus: "none",
                requestType: null,
                friendshipId: null,
              }
            : null,
        );
      }
    } else {
      console.warn("Follow failed", await res.text());
    }
  } catch (err) {
    console.error("Follow error", err);
  } finally {
    setActionLoading(false);
  }
}

export async function handleFriendAction(
  relationship: Relationship | null,
  setRelationship: React.Dispatch<React.SetStateAction<Relationship | null>>,
  setActionLoading: React.Dispatch<React.SetStateAction<boolean>>,
  profileId: string,
  currentUser?: CurrentUser | null,
  socket?: ReturnType<typeof useSocket>,
) {
  if (!relationship) return;

  const currentStatus = relationship.friendStatus;
  const requestType = relationship.requestType;

  let method: "POST" | "DELETE" = "POST";
  let endpoint = "/api/friends/request";
  let body: any = { userId: profileId };
  let isSendingNewRequest = false;

  if (currentStatus === "pending") {
    if (requestType === "sent") {
      method = "DELETE";
      endpoint = "/api/friends/request";
      body = { userId: profileId };
    } else if (requestType === "received") {
      method = "POST";
      endpoint = "/api/friends/accept";

      if (!relationship.friendshipId) {
        console.error("Can't accept friend request: no friendshipId");
        setActionLoading(false);
        return;
      }
      body = { friendshipId: relationship.friendshipId };
    }
  } else if (currentStatus === "accepted") {
    method = "DELETE";
    endpoint = "/api/friends/remove";

    if (!relationship.friendshipId) {
      console.error("Can't remove friend: no friendshipId");
      setActionLoading(false);
      return;
    }
    body = { friendshipId: relationship.friendshipId };
  } else if (currentStatus === "none") {
    isSendingNewRequest = true;
  }

  setActionLoading(true);
  try {
    const res = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      credentials: "include",
    });
    if (!res.ok) throw new Error(await res.text());

    const data: Relationship = await res.json();
    setRelationship((prev) => (prev ? { ...prev, ...data } : data));

    if (isSendingNewRequest && socket && currentUser && data.friendshipId) {
      const senderData = {
        userId: currentUser.id,
        userName: currentUser.username || currentUser.name,
        userImage: currentUser.image || "",
        userEmail: "",
        userState: true,
      };
      socket.emit(
        "sendFriendRequest",
        senderData,
        profileId,
        data.friendshipId,
      );
    }

    if (
      currentStatus === "pending" &&
      requestType === "received" &&
      socket &&
      currentUser
    ) {
      const senderData = {
        userId: currentUser.id,
        userName: currentUser.username || currentUser.name,
        userImage: currentUser.image || "",
        userEmail: "",
        userState: true,
      };
      socket.emit("newFriendRequest", {
        notifReceiver: profileId,
        sender: senderData,
      });
    }
  } catch (err) {
    console.error("friend error", err);
  } finally {
    setActionLoading(false);
  }
}

export default function FriendFollow({ profileId }: { profileId: string }) {
  const [relationship, setRelationship] = useState<Relationship | null>(null);
  const [fetching, setFetching] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const socket = useSocket(currentUser?.id || "");

  useEffect(() => {
    async function loadCurrentUser() {
      const user = await fetchCurrentUser();
      setCurrentUser(user);
    }

    void loadCurrentUser();
  }, []);

  useEffect(() => {
    let isCurrent = true;

    async function loadRelationship() {
      try {
        setFetching(true);
        const res = await fetch(
          `/api/friends/relations?targetId=${profileId}`,
          { credentials: "include" },
        );

        if (!res.ok) throw new Error();
        const data: Relationship = await res.json();
        if (isCurrent) setRelationship(data);
      } catch (err) {
        console.error("Couldn't load relationship", err);
      } finally {
        if (isCurrent) setFetching(false);
      }
    }
    loadRelationship();

    return () => {
      isCurrent = false;
    };
  }, [profileId]);

  const onFollowToggle = () =>
    handleFollowToggle(
      relationship,
      setRelationship,
      setActionLoading,
      profileId,
      currentUser,
      socket,
    );
  const onFriendAction = () =>
    handleFriendAction(
      relationship,
      setRelationship,
      setActionLoading,
      profileId,
      currentUser,
      socket,
    );

  return renderButtons({
    relationship,
    fetching,
    actionLoading,
    onFollowToggle,
    onFriendAction,
    profileId,
    currentUser,
    socket,
  });
}
