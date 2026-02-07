"use client";

import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";

export function EmptyChatState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 text-center">
      <MessageCircle size={48} strokeWidth={1.5} />

      <h3 className="mt-4 text-base font-semibold text-gray-900">
        Select a conversation
      </h3>

      <p className="mt-1 text-sm">
        Choose a friend from the list to start chatting
      </p>
    </div>
  );
}



//state controls whats inside a panel
//route control which panel is active
import { Search } from "lucide-react";



type GetChatsProps = {
  onClick: () => void;
  active: boolean;
};


export function GetChats({ active, onClick }: GetChatsProps) {
  return (
    <button
      onClick={onClick}
      className={`
        flex-1 py-3 text-center font-medium
        border-b-2 transition
        ${
          active
            ? "border-rose-600 text-rose-600"
            : "border-transparent text-gray-500 hover:text-gray-700"
        }
      `}
    >
      Chats
    </button>
  );
}


type GetFriendsProps = {
  onClick: () => void;
  active: boolean;
};


export function GetFriends({ active, onClick }: GetFriendsProps) {
  return (
    <button
      onClick={onClick}
      className={`
        flex-1 py-3 text-center font-medium
        border-b-2 transition
        ${
          active
            ? "border-rose-600 text-rose-600"
            : "border-transparent text-gray-500 hover:text-gray-700"
        }
      `}
    >
      Friends
    </button>
  );
}

export function GetSearch () {
  return (
    <div
      className=" !m-2 flex items-center gap-1 w-full h-8 rounded-full border border-gray-200 focus-within:border-blue-200 transition
      "
    >
      <Search
        size={18}
        className=" !m-2 text-gray-400 flex-shrink-0"
      />

      <input
        type="text"
        placeholder="Search Friends ..."
        className="
          w-full bg-transparent text-sm placeholder:text-gray-400 outline-none
        "
      />
    </div>
  );
}

import FriendItem from "./friendItem";

import type { Friend } from "./friendItem";

type SidebarContentProps = {
  mode: "chats" | "friends";
  friends: Friend[];
  chats: Chat[];
  loading: boolean;
};


function SidebarLoading() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="px-4 py-2 flex gap-3 animate-pulse">
          <div className="w-9 h-9 bg-gray-200 rounded-full" />
          <div className="flex-1 h-4 bg-gray-200 rounded" />
        </div>
      ))}
    </>
  );
}
function ChatsContent({ chats, loading }: { chats: Chat[]; loading: boolean }) {
  if (loading) {
    return <SidebarLoading />;
  }

  if (chats.length === 0) {
    return (
      <div className="p-4 text-gray-400 text-sm">
        No conversations yet
      </div>
    );
  }

  return (
    <div className="!m-4 flex flex-col gap-4">
      {chats.map((chat) => (
        <FriendItem
          key={chat.id}
          friend={chat.user}
          subtitle={chat.lastMessageText}
          unreadCount={chat.unreadCount}
          showStatus={true}
        />
      ))}
    </div>
  );
}
function FriendsContent({
  friends,
  loading,
}: {
  friends: Friend[];
  loading: boolean;
}) {
  if (loading) {
    return <SidebarLoading />;
  }

  if (friends.length === 0) {
    return (
      <div className="p-4 text-gray-400 text-sm ">
        No friends
      </div>
    );
  }

  return (
    <div className="!m-4 flex flex-col gap-4">
      {friends.map((friend) => (
        <FriendItem key={friend.id} friend={friend} />
      ))}
    </div>
  );
}

export function SidebarContent({
  mode,
  friends,
  chats,
  loading,
}: SidebarContentProps) {
  return mode === "chats" ? (
    <ChatsContent chats={chats} loading={loading} />
  ) : (
    <FriendsContent friends={friends} loading={loading} />
  );
}




type Chat = {
  id: string;
  user: Friend;
  lastMessageText: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
};

function useSidebarData() {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [friendsRes, chatsRes] = await Promise.all([
          fetch("/api/friends"),
          fetch("/api/chat"),
        ]);

        const friendsData = await friendsRes.json();
        const chatsRaw = await chatsRes.json();

        const normalizedChats = chatsRaw.map((chat: any) => ({
          id: chat.id,
          user: chat.user.user,
          lastMessageText: chat.lastMessageText,
          // lastMessageAt: chat.lastMessageAt,
          unreadCount: chat.unreadCount,
        }));

        setFriends(friendsData);
        setChats(normalizedChats);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return {
    friends,
    chats,
    loading,
  };
}


export function SideChat() {
  const [mode, setMode] = useState<"chats" | "friends">("chats");
  const { friends, chats, loading } = useSidebarData();

  return (
    <div className="w-full h-full m-5 bg-white border-2 border-gray-100 rounded-xl flex flex-col">
      <div className="flex h-12">
        <GetChats 
          active={mode === "chats"}
          onClick={() => setMode("chats")} />
        <GetFriends
          active={mode === "friends"}
          onClick={() => setMode("friends")} />
      </div>

      <div className="h-16 flex items-center border-b-2 border-gray-200">
        <GetSearch />
      </div>

      <div className="flex-1">
        <SidebarContent mode={mode} friends={friends} chats={chats} loading={loading} />
      </div>
    </div>
  );
}