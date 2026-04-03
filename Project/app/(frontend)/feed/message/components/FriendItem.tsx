"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FriendItemProps } from "@/lib/types"

async function getConversId(FrienId: string) {
    try {
        const response = await fetch(`/api/chat/conversations/create-or-get/${FrienId}`, { method: "POST" });
        if (!response.ok) {
            throw new Error(`Failed to get coversation Id`);
        }

        return ((await response.json()).conversationId);
    }
    catch (error) {
        console.error(error);
    }
}

export default function FriendItem({ friend, subtitle, unreadCount, showStatus = true, isActive, onClick }: FriendItemProps) {

    const router = useRouter();
    const [src, setSrc] = useState(friend.image || "/default.png");

    async function handleClick() {
        onClick();
        const convId = await getConversId(friend.id);
        router.push(`/feed/message/${convId}`)
    }



    return (
        <div className={
            isActive ? "h-[70px] w-full flex items-center gap-3 px-4 py-2 hover:rounded-md cursor-pointer bg-[#FDF2F4]" : "h-[70px] w-full flex items-center gap-3 px-4 py-2 hover:rounded-md cursor-pointer hover:bg-[#FDF2F4]"
        }
            onClick={() => handleClick()}>
            <div className="relative">
                <img
                    src={src}
                    alt={friend.username}
                    className="size-12 rounded-full !ml-2 cursor-pointer hover:opacity-80 transition-opacity"
                    onError={(e) => {
                        if (e.currentTarget.src.endsWith("/default.png")) return;
                        setSrc("/default.png");
                    }}
                    onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/feed/profile/${friend.id}`);
                    }}
                />

                <span
                    className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${friend.isOnline ? "bg-green-500" : "bg-gray-400"
                        }`}
                />
            </div>

            <div className="flex flex-col">
                <span className="font-semibold tracking-tighter text-base">
                    {friend.username ?? "Unknown user"}
                </span>

                <span className="text-xs text-gray-500 truncate">
                    {subtitle
                        ? subtitle
                        : showStatus
                            ? friend.isOnline
                                ? "Online" : "Offline"
                            : null}
                </span>
            </div>

            {(unreadCount ?? 0) > 0 && (
                <span className=" !ml-auto min-w-[20px] h-5 px-1.5 flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-medium">
                    {unreadCount}
                </span>
            )}
        </div>
    );
}
