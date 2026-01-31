"use client";

import styles from "./back.module.css";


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


import { useState } from "react";
import { MessageCircle } from "lucide-react";

export function EmptyChatState() {
  return (
    <div className={styles.emptyState}>
      <MessageCircle size={48} strokeWidth={1.5}/>
      <h3>Select a conversation</h3>
      <p>Choose a friend from the list to start chatting</p>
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

