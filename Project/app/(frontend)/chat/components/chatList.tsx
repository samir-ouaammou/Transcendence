"use client";

import { FiMessageCircle as icon} from "react-icons/fi";
import styles from "./back.module.css";
import { useState } from "react";
import { MessageCircle } from "lucide-react";


export const DefaultChatBox = () => {
    const Icon = icon;
    return (
        <aside className="w-[68%] h-[95%] !my-[1.4%] !ml-[30.6%] bg-white flex flex-col shadow-lg border border-[#ffffff] rounded-lg">
            <div className="flex flex-col items-center justify-center h-full">
                <Icon size={150} color="#D1D5DB" />
                <span className="text-[#1F2937] font-bold text-4xl"> Select a convesation </span>
                <p className="text-[#6B7280] text-base tracking-widest"> choose a friend from the list to start chatting</p>
            </div>
        </aside>
    );
};


export default function BackPage() {
  return (
    <div className="back_page">
      <div className="top-bar">
        <div className="right-bar"> </div>
        <div className="search-bar"> </div>
        <div className="left-bar"> </div>
      
      </div>
        <div className="side-bar">
      </div>
      
      <div className="bottom-bar"> </div>
    </div>
  );
}

export function SideChat() {
  return (
    <div
      className="
        w-full
        min-w-[70%]
        max-w-[100%]
        border-2 border-gray-100
        rounded-xl
        h-full
        m-5
        bg-white
        sm:w-full
      "
    >

    </div>
  );
}


// export function SideChat() {
//   return (
//       <div className={styles.chatList}></div>
//   );
// }
