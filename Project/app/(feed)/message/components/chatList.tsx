"use client";

import styles from "./back.module.css";

import { useState } from "react";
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


export function SideChat() {
  const [friends, setFriends] = useState<any[]>([]);
  const [open, setOpen] = useState(false);

  async function loadFriends() {
    if (open) return;

    const res = await fetch("/api/friends");
    const data = await res.json();

    setFriends(data);
    setOpen(true);
  }

  return (
    <div
      className="
        w-full
        border-2 border-gray-100
        rounded-xl
        h-full
        m-5
        bg-white
        flex flex-col
      "
    >
      <button
        onClick={loadFriends}
        className="px-4 py-3 border-b text-left font-semibold hover:bg-gray-50"
      >
        Friends
      </button>

      <div className="flex-1 overflow-y-auto">
        {friends.map((friend) => (
          <div
            key={friend.id}
            className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
          >
            {friend.name}
          </div>
        ))}
      </div>
    </div>
  );
}
