import React from "react";
import styles from "./components/back.module.css";

import { SideChat } from "./components/chatList";



export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full w-full gap-4">

      <aside className="w-100  m-2
          flex-1
          sm:flex-none
          sm:w-[400px]">
        <SideChat />
      </aside>

      {/* convo*/}
      <main className="
        flex-1
        m-2
        bg-white
        border-2 border-gray-100

        rounded-xl
        flex flex-col
        overflow-hidden
        hidden sm:flex
      ">
        {children}
      </main>

    </div>
  );
}
