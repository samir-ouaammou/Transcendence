import { useState } from "react";

export type Friend = {
  id: string;
  name: string;
  avatar?: string | null;
  isOnline: boolean;
};

type FriendItemProps = {
  friend: Friend;
  subtitle?: string | null;
  unreadCount?: number;
  showStatus?: boolean;
};

export default function FriendItem({ friend, subtitle, unreadCount, showStatus = true }: FriendItemProps) {
  const [src, setSrc] = useState(
    friend.avatar ? `/${friend.avatar}` : "/default.png"
  );

  return (
    <div className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-100 cursor-pointer">
      <div className="relative">
        <img
          src={src}
          alt={friend.name}
          className="w-9 h-9 rounded-full object-cover"
          onError={(e) => {
            if (e.currentTarget.src.endsWith("/default.png")) return;
            setSrc("/default.png");
          }}
        />

        <span
          className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${
            friend.isOnline ? "bg-green-500" : "bg-gray-400"
          }`}
        />
      </div>

      <div className="flex flex-col min-w-0">
        <span className="text-sm font-medium text-gray-800">
          {friend.name ?? "Unknown user"}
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
