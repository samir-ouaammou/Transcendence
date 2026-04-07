"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import useSocket from "@/lib/socket";
import { IoIosSend as Icon } from "react-icons/io";
import { Message, Conversation, ChatClientProps } from "@/lib/types";

export default function ChatClient({
  conversationId,
  currentUserId,
}: ChatClientProps) {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [input, setInput] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () =>
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

  const [currentUser, setCurrentUser] = useState<string | undefined>(undefined);

  useEffect(() => {
    const fetchUser = async () => {
      const res = await fetch("/api/auth/me");
      if (!res.ok) return;

      const { id } = await res.json();
      setCurrentUser(id);
    };

    fetchUser();
  }, []);

  const socket = useSocket(currentUser);

  useEffect(() => {
    async function loadConversation() {
      if (!conversationId) return;
      try {
        const res = await fetch(`/api/chat/messages/${conversationId}`);
        if (!res.ok) throw new Error("Failed to load conversation");

        const data = await res.json();
        setMessages(data.messages ?? []);
        setConversation({ participants: [{ user: data.friend }] });
      } catch (err) {
        console.error(err);
      }
    }
    loadConversation();
  }, [conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!socket || !conversationId) return;

    socket.emit("joinRoom", conversationId);

    const onReceiveMessage = (data: any) => {
      if (data.message?.sender && data.message.sender.id !== currentUserId) {
        setMessages((prev) => {
          const exists = prev.some((msg) => msg.id === data.message.id);
          if (exists) return prev;
          return [...prev, data.message];
        });
      }
    };

    socket.on("receiveMessage", onReceiveMessage);

    return () => {
      socket.off("receiveMessage", onReceiveMessage);
    };
  }, [socket, conversationId, currentUserId]);

  const friend = conversation?.participants[0]?.user;
  const friendName = friend?.username;
  const friendImage = friend?.image;

  async function sendMessage() {
    if (!input.trim()) return;

    const messageContent = input.trim();
    setInput("");

    try {
      const res = await fetch(`/api/chat/messages/${conversationId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, content: messageContent }),
      });

      if (!res.ok) throw new Error("Failed to send message");

      const newMessage = await res.json();

      setMessages((prev) => {
        const exists = prev.some((msg) => msg.id === newMessage.id);
        if (exists) return prev;
        return [...prev, newMessage];
      });

      socket?.emit("sendMessage", {
        conversationId,
        message: newMessage,
        senderId: currentUserId,
        receiverId: friend?.id,
      });
    } catch (err) {
      console.error(err);

      setInput(messageContent);
    }
  }

  return (
    <div className="flex flex-col h-full rounded-xl">
      <div className="flex gap-4 !pl-[25px] !pt-[10px] !pb-[10px] border-b-2 border-b-[#dee1e6] shadow-sm rounded-t-xl">
        <button
          type="button"
          onClick={() =>
            friend?.id && router.push(`/feed/profile/${friend.id}`)
          }
          className="flex items-center gap-4 cursor-pointer hover:opacity-80 transition-opacity"
        >
          <img
            src={friendImage || "/default.png"}
            alt="User avatar"
            className="size-10.5 rounded-[50%] border-2"
            onError={(e) => {
              if (e.currentTarget.src.endsWith("/default.png")) return;
              e.currentTarget.src = "/default.png";
            }}
          />
          <h1 className="flex items-center justify-center pt-[2px] font-medium tracking-tighter text-xl ">
            {friendName}
          </h1>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 !space-y-2">
        {messages.map((msg) => {
          const isMine = msg.sender.id === currentUserId;
          return (
            <div
              key={msg.id}
              className={`px-3 py-2 rounded-lg w-fit max-w-[70%] ${
                isMine ? "!ml-auto bg-[#DC2E4E] text-white" : "bg-gray-200"
              }`}
            >
              <p className="text-sm">{msg.content}</p>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t-2 border-t-[#dee1e6] shadow-sm p-4 flex items-center gap-2">
        <input
          type="text"
          placeholder="Type your message here..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          className="text-sm w-full h-[38px] rounded-xl pl-3 bg-[#f6f5f4] border-2 border-[#E5E7EB]"
        />
        <div
          onClick={() => sendMessage()}
          className="bg-[#DC2E4E] rounded-full p-2 cursor-pointer transition-transform hover:scale-110 active:scale-95"
        >
          <Icon size={22} color="#fff" />
        </div>
      </div>
    </div>
  );
}
