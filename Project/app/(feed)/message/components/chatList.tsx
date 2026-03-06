"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { FiMessageCircle as icon} from "react-icons/fi";
import { Search } from "lucide-react";
import FriendItem from "./FriendItem";
import useSocket from "@/lib/socket";
import {GetChatsProps , Friend , Chat , GetFriendsProps , SidebarContentProps , searchProps } from "@/lib/types"

export function EmptyChatState()
{
	const Icon = icon;
	return (
			<div className="flex flex-col items-center justify-center h-full">
				<Icon size={150} color="#D1D5DB" />
				<span className="text-[#1F2937] font-bold text-4xl"> Select a convesation </span>
				<p className="text-[#6B7280] text-base tracking-widest"> choose a friend from the list to start chatting</p>
			</div>
	);
};


export function GetChats({ active, hovered, onClick, onMouseEnter, onMouseLeave }: GetChatsProps) {
	const highlighted = hovered || active;
	return (
    <button
		onClick={onClick}
		onMouseEnter={onMouseEnter}
		onMouseLeave={onMouseLeave}
		className={`text-xl text-left font-semibold w-full  h-[60%]  cursor-pointer flex justify-center
        ${highlighted ? "border-b-4 border-b-[#C084FC] text-black" : "text-[#6B7280]"}`} >
    Chats
    </button>
);
}

export function GetFriends({ active, hovered, onClick, onMouseEnter, onMouseLeave }: GetFriendsProps) {
	const highlighted = hovered || active;
	return (
    <button
		onClick={onClick}
		onMouseEnter={onMouseEnter}
		onMouseLeave={onMouseLeave}
		className={`text-xl text-left font-semibold w-full h-[60%]  cursor-pointer flex justify-center
        ${highlighted ? "border-b-4 border-b-[#C084FC] text-black" : "text-[#6B7280]"}`} >
		Friends
    </button>
	);
}


export function GetSearch ({search, setSearch}:searchProps) {
	return (
    <div className=" !m-2 flex items-center gap-1 w-full h-8 rounded-full border border-gray-200 focus-within:border-blue-200 transition " >
    	<Search size={18} className=" !m-2 text-gray-400 flex-shrink-0"/>

    	<input	type="text" placeholder="Search Friends ..."
				className=" w-full bg-transparent text-sm placeholder:text-gray-400 outline-none "
				value={search}
				onChange={(e) => setSearch(e.target.value)}
    	/>
    </div>
	);
}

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

function ChatsContent({ chats, loading, activeConversationId, setActiveConversationId, resetUnread, currentUserId }: { chats: Chat[]; loading: boolean ; activeConversationId: string | null; setActiveConversationId: (id: string) => void ; resetUnread: (id: string) => void; currentUserId:string })
{ 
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
		<div className="flex-col gap-4 px-4 py-2 min-h-0">
		{chats.map((chat) => (
			<FriendItem 
			key={chat.id}
			friend={chat.user}
			subtitle={chat.lastMessageText}
			unreadCount={chat.unreadCount}
			showStatus={true}
			isActive={activeConversationId === chat.id}
			onClick={async () =>
			{
				setActiveConversationId(chat.id);
				resetUnread(chat.id);
				await fetch(
				`/api/chat/conversations/${chat.id}/counter`,
				{ method: "PATCH" }
			);}
			}
			currentUserId={currentUserId}
			/>
		))}
		</div>
	);
}

function FriendsContent({ friends, loading, currentUserId}: { friends: Friend[]; loading: boolean; currentUserId:string}) {

	const [activeFriendId, setActiveFriendId] = useState<string | null>(null);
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
    <div className="flex-col gap-4 px-4 py-2 min-h-0">
    	{friends.map((friend) => (
        <FriendItem key={friend.id}
        friend={friend}
        isActive={activeFriendId === friend.id}
        onClick={() => setActiveFriendId(friend.id)}
        currentUserId={currentUserId}
        />
    	))}
    </div>
	);
}

export function SidebarContent({ mode, friends, chats, loading, activeConversationId, setActiveConversationId, resetUnread, currentUserId }: SidebarContentProps  & {
	activeConversationId: string | null;
	setActiveConversationId: (id: string) => void;
	resetUnread: (id: string) => void;
	}) {
		return (
		<div className="flex flex-col gap-4 px-4 py-2 min-h-0">
			{mode === "chats" ? (
			<ChatsContent chats={chats} loading={loading} activeConversationId={activeConversationId} setActiveConversationId={setActiveConversationId} resetUnread={resetUnread} currentUserId={currentUserId}  />
		) : (
			<FriendsContent friends={friends} loading={loading} currentUserId={currentUserId} />
			)}
		</div>
		);
}

function useSidebarData(activeConversationId:string | null)
{
	const [friends, setFriends] = useState<Friend[]>([]);
	const [chats, setChats] = useState<Chat[]>([]);
	const [loading, setLoading] = useState(true);
	const activeConversationIdRef = useRef(activeConversationId);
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
        activeConversationIdRef.current = activeConversationId;
    }, [activeConversationId]);

	useEffect(() =>
	{
		if (!socket)
			return ;

		const handleReceive = (data: any) =>
		{
			console.error(`data.conversationId : ${data.conversationId}`);
			console.error(`activeConversationId: ${activeConversationIdRef.current}`);
			console.error("we're hereeeeeeee\n");

				setChats((prev) => prev.map((chat) => { 

					if (chat.id === data.conversationId)
					{
						return {
							...chat ,
							lastMessageText:data.message.content,
							lastMessageAt  :data.message.createdAt,
							unreadCount    :data.conversationId !== activeConversationIdRef.current
											? chat.unreadCount + 1 : data.unreadCount
							};
					}
					return chat;
				} ));
			}

		socket.on("sidebarMessage", handleReceive);
		return () => {
			socket.off("sidebarMessage", handleReceive);
		};

	}, [socket]);

	function resetUnread(conversationId: string) {
		setChats(prev => prev.map(chat => chat.id === conversationId
				? { ...chat, unreadCount: 0 }
				: chat
		)
		);
	}

	useEffect(() => {
        if (!socket)
			return;

        const handleUserOnline = (userId: string) =>{
            setFriends((prev) => prev.map((friend) =>
                friend.id === userId
                    ? { ...friend, isOnline: true }
                    : friend
            ));

            setChats((prev) => prev.map((chat) =>
                chat.user.id === userId
                    ? { ...chat, user: { ...chat.user, isOnline: true } }
                    : chat
            ));
        };

        const handleUserOffline = (userId: string) => {
            setFriends((prev) => prev.map((friend) =>
                friend.id === userId
                    ? { ...friend, isOnline: false }
                    : friend
            ));

            setChats((prev) => prev.map((chat) =>
                chat.user.id === userId
                    ? { ...chat, user: { ...chat.user, isOnline: false } }
                    : chat
            ));
        };

        socket.on("UserOnline", handleUserOnline);
        socket.on("UserOffline", handleUserOffline);

        return () => {
            socket.off("UserOnline", handleUserOnline);
            socket.off("UserOffline", handleUserOffline);
        };
    }, [socket]);


	useEffect(() => {
    	async function fetchData() {
		try {
        const [friendsRes, chatsRes] = await Promise.all([
			fetch("/api/friends"),
			fetch("/api/chat"),
        ]);

        const friendsData = await friendsRes.json();
        const chatsRaw = await chatsRes.json();

        const normalizedChats = await Promise.all(
        chatsRaw.map(async (chat: any) => {
		
		const res = await fetch( `/api/chat/conversations/${chat.id}/counter`);
        const counter = await res.json();


		return {
            id  : chat.id,
            user: chat.user.user,
            lastMessageText: chat.lastMessageText,
            unreadCount:counter.unreadMessages,
		};
		})
		);
        setFriends(friendsData);
        setChats(normalizedChats);
		} finally {
			setLoading(false);
		}
    }

    fetchData();
	}, []);

	return { friends, chats, loading, resetUnread};
}

export function SideChat()
{
	const [mode, setMode] = useState<"chats" | "friends">("chats");
	const [hovered, setHovered] = useState<"chats" | "friends" | null>(null);
	const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
	const { friends, chats, loading, resetUnread } = useSidebarData(activeConversationId);
	const [search, setSearch] = useState("")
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
	

	const filteredFriends = useMemo(() => {
	return friends.filter((friend) =>
		friend.username.toLowerCase().includes(search.toLowerCase())
	);
	}, [friends, search]);

	const filteredChats = useMemo(() => {
		return chats.filter((chat) =>
		chat.user.username.toLowerCase().includes(search.toLowerCase())
		);
	}, [chats, search]);
	
	return (
    <div className="border-2 border-gray-100 rounded-xl h-full m-5 bg-white flex flex-col mt-0">
		<div className="h-[7.5%] w-full flex justify-center items-center border-b-2 border-b-[#dee1e6] shadow-sm">

			<GetChats
			active={mode === "chats" && hovered !== "friends"}
			hovered={hovered === "chats"}
			onClick={() => setMode("chats")}
			onMouseEnter={() => setHovered("chats")}
			onMouseLeave={() => setHovered(null)}
			/>

			<GetFriends
			active={mode === "friends" && hovered !== "chats"}
			hovered={hovered === "friends"}
			onClick={() => setMode("friends")}
			onMouseEnter={() => setHovered("friends")}
			onMouseLeave={() => setHovered(null)}
			/>

		</div>

		<div className="h-16 flex items-center border-b-2 border-gray-200">
			<GetSearch search={search} setSearch={setSearch}/>
		</div>
		<div className="flex flex-col flex-1 min-h-0 overflow-y-auto">
			<SidebarContent mode={mode} friends={filteredFriends} chats={filteredChats} loading={loading} 
			activeConversationId={activeConversationId} setActiveConversationId={setActiveConversationId} resetUnread={resetUnread} currentUserId={currentUser || ""}/>
		</div>
		</div>
	);
}



