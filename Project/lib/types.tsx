import type { IconType } from 'react-icons';

export type GetChatsProps = {
    onClick: () => void;
    active: boolean;
    hovered: boolean;
    onMouseEnter?: () => void;
    onMouseLeave?: () => void;
};

export type GetFriendsProps = {
    onClick: () => void;
    active: boolean;
    hovered: boolean;
    onMouseEnter?: () => void;
    onMouseLeave?: () => void;
};

export type SidebarContentProps = {
    mode: "chats" | "friends";
    friends: Friend[];
    chats: Chat[];
    loading: boolean;
    currentUserId:string
};

export type Chat = {
    id: string;
    user: Friend;
    lastMessageText: string | null;
    lastMessageAt: string | null;
    unreadCount: number;
};

export type Friend = {
    id: string;
    username: string;
    name: string;
    image?: string | null;
    isOnline: boolean;
    onClick?: () => void;
};

export type FriendItemProps = {
    friend: Friend;
    subtitle?: string | null;
    unreadCount?: number;
    showStatus?: boolean;
	isActive:boolean;
	onClick: () => void;
    currentUserId:string;
};


export interface Message {
    id: string;
    content: string;
    sender: {
        id: string;
        username: string;
        avatar?: string;
    };
	createdAt: string;
}

export interface Participant {
    user: {
        id: string;
        username: string;
        avatar?: string;
    };
}

export interface Conversation {
    participants: Participant[];
}

export interface ChatClientProps {
    conversationId: string;
    currentUserId: string;
}

export interface searchProps
{
	search: string;
    setSearch: (value: string) => void;
}

export interface NavItem {
  id: string;
  label: string;
  icon: IconType;
  path: string;
}


export type UserSideProps = {
	display: string;
	onMouseEnter?: () => void;
	onMouseLeave?: () => void;
};

export interface comment {
    id: string;
    content: string;
    createdAt: Date;
    user: {
        id: string;
        username: string | null;
        image: string | null;
    };
    likeComments?: { userId: string }[];
    _count?: { likeComments: number };
}

export interface Pin {
    id: string;
    imageUrl: string;
    title?: string | null;
    tags?: string[];
    description?: string | null;
    createdAt: Date | string;
    user?: {
        id: string;
        username: string | null;
        image?: string | null;
    };
    _count?: {
        likes?: number;
        comments?: number;
    };
    likes?: any[];
    comments?: comment[];
}

export type NotificationType = "LIKE" | "COMMENT" | "FRIEND_REQUEST" | "FRIEND_ACCEPTED" | "NEW_FOLLOWER" | "NEW_UNFOLLOWER";

export type User = {
	userId?: string
	userName: string
	userImage: string
	userEmail: string
	userState: Boolean
}

export type Notification = {
    id?             : string;
    Textcontent     : string;
    Sender          : User;
    Commentaire?    : string;
    PinImage?       : string | null;
    fromUserId?     : string;
    read            : boolean;
    type            : NotificationType;
    friendshipId?   : string | null;
};
