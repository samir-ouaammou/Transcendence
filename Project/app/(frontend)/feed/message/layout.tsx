import React from "react";
import { SideChat } from "./components/chatList";

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-[101%] w-full gap-2 -mt-4">
      <aside
        className="
          w-full
          md:flex-none
          md:w-[400px]"
      >
        <SideChat />
      </aside>

      <main
        className="
        flex-1
        bg-white
        border-2 border-gray-100
        rounded-xl
        flex flex-col
        hidden sm:flex
      "
      >
        {children}
      </main>
    </div>
  );
}
