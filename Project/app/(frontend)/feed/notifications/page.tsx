"use client";

import useSocket from "@/lib/socket";
import { getCurrentUser } from "@/lib/user.service";
import { useEffect, useState } from "react";
import {User, Notification , NotificationType} from "@/lib/types";

export default function Notifications() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [currentUser, setCurrentUser] = useState<{ id: string } | null>(null);

    useEffect(() => {
        async function loadCurrentUser() {
            const user = await getCurrentUser();
            setCurrentUser(user as { id: string } | null);
        }

        void loadCurrentUser();
    }, []);

    const socket = useSocket(currentUser?.id);

    useEffect(() => {
        if (!socket || !currentUser) return;

        // const saveNotification = async (payload: {
        //     fromUserId?: string;
        //     type: NotificationType;
        //     content: string;
        // }) => {
        //     const response = await fetch("/api/notifications", {
        //         method: "POST",
        //         headers: {
        //             "Content-Type": "application/json",
        //         },
        //         body: JSON.stringify(payload),
        //     });

        //     if (!response.ok) {
        //         console.error("Failed to save notification");
        //     }
        // };

        const handleLikeNotif = (sender:User, pinImage: string) => {

            setNotifications((prev) => [
                {
                    Textcontent:"liked your post",
                    Sender: sender,
                    PinImage:pinImage,
                    read: false,
                    fromUserId: sender.userId,
                    type: "LIKE",
                },
                ...prev,
            ]);

            // void saveNotification({
            //     fromUserId: sender.userId,
            //     type: "LIKE",
            //     content:"liked your post" ,
            // });
        };

        const handleCommentNotif = ( sender:User, pinImage: string, commentaire: string) => {

			setNotifications((prev) => [
                {
                    Textcontent : ` commented on your post: ${commentaire}`,
					Commentaire : commentaire,
                    Sender:sender,
                    PinImage:pinImage,
                    read: false,
                    fromUserId: sender.userId,
                    type: "COMMENT",
                },
                ...prev,
            ]);

            // void saveNotification({
            //     fromUserId: sender.userId,
            //     type: "COMMENT",
            //     content: ` commented on your post: `,
            // });
        };

        const handleFriendRequestNotif = (sender:User) => {

            setNotifications((prev) => [
            {

				Textcontent:`requested to follow you`,
				Sender:sender,
                read: false,
                fromUserId: sender.userId,
                type: "FRIEND_REQUEST",
            },
            ...prev,
            ]);

            // void saveNotification({
            //     fromUserId: sender.userId,
            //     type: "FRIEND_REQUEST",
            //     content: `requested to follow you`,
            // });
        };

        const handleNewFriendNotif = (sender: User) => {

            setNotifications((prev) => [
            {
				Textcontent:`is now your friend`,
				Sender:sender,
				read: false,
                fromUserId: sender.userId,
                type: "FRIEND_ACCEPTED",
            },
            ...prev,
            ]);

            // void saveNotification({
            //     fromUserId: sender.userId,
            //     type: "FRIEND_ACCEPTED",
            //     content: `is now your friend`,
            // });
        };
        
        const handleFollowNotif = (sender: User) =>
        {

            setNotifications((prev) => [
				{
					Textcontent:`followed you`,
					Sender:sender,
					read: false,
					fromUserId: sender.userId,
					type: "NEW_FOLLOWER",
	            },
            ...prev,
            ]);

            // void saveNotification({
            //     fromUserId: sender.userId,
            //     type: "NEW_FOLLOWER",
            //     content: `followed you`,
            // });
        };

        const handleUnFollowNotif = (sender: User) => {
            setNotifications((prev) => [
            {
				Textcontent:`Unfollowed you`,
				Sender:sender,
				fromUserId: sender.userId,
                read: false,
                type: "NEW_UNFOLLOWER",
            },
            ...prev,
            ]);

            // void saveNotification({
            //     fromUserId: sender.userId,
            //     type: "NEW_UNFOLLOWER",
            //     content: `Unfollowed you`,
            // });
        };

        
        socket.on("addLikeNotification", handleLikeNotif);
        socket.on("addcommentNotification", handleCommentNotif);
        socket.on("FriendRequestNotification", handleFriendRequestNotif);
        socket.on("NewFriendNotification", handleNewFriendNotif);
        socket.on("followNotification", handleFollowNotif);
        socket.on("unfollowNotification", handleUnFollowNotif);

        return () =>
        {
            socket.off("NewFriendNotification", handleNewFriendNotif);
            socket.off("addLikeNotification", handleLikeNotif);
            socket.off("addcommentNotification", handleCommentNotif);
            socket.off("FriendRequestNotification", handleFriendRequestNotif);
            socket.off("followNotification", handleFollowNotif);
            socket.off("unfollowNotification", handleUnFollowNotif);
        };
    }, [socket, currentUser]);

    return (
			<div className="flex h-full flex-col gap-2">
				{notifications.length === 0 ? (
					<p className="text-sm text-gray-400">No notifications yet.</p>
				) : (
					notifications.map((item, index) =>
					(
						(item.type === "LIKE") ? (
							<div key={item.id ?? index} className="text-white">
								<div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm hover:shadow-md transition-shadow border border-gray-100 cursor-pointer">
								<div className="flex items-center gap-3">
									<div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
										{item.Sender.userName?.charAt(0) ?? "S"}
									</div>
									<p className="text-sm text-gray-700">
										<span className="font-semibold text-gray-900">
											{item.Sender.userName ?? "Someone"}
										</span>{" "}
										liked your post:
									</p>
								</div>
								{item.PinImage && <img src={item.PinImage} alt="liked pin" className="h-14 w-14 rounded-lg border border-gray-200 object-cover"/>}
								</div>                        
							</div>
						) : ( item.type === "COMMENT") ? (
							<div key={item.id ?? index} className="text-white">
								<div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm hover:shadow-md transition-shadow border border-gray-100 cursor-pointer">
									<div className="flex max-w-[80%] items-start gap-3">
										<div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-semibold text-green-600">
											{item.Sender.userName?.charAt(0) ?? "S"}
										</div>
										<div className="flex flex-col">
											<p className="text-sm text-gray-700">
												<span className="font-semibold text-gray-900">
													{item.Sender.userName ?? "Someone"}
												</span>{" "}
												commented on your post
											</p>
											{item.Commentaire && <p className="mt-1 rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-600">
												{item.Commentaire}
											</p>}
										</div>
									</div>
									{item.PinImage &&< img src={item.PinImage} alt="commented pin" className="h-14 w-14 rounded-lg border border-gray-200 object-cover" />}
							</div>
							</div>
						) : ( item.type === "FRIEND_REQUEST") ? (
							<div key={item.id ?? index} className="text-white">
								<div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm hover:shadow-md transition-shadow border border-gray-100 cursor-pointer">                
									<div className="flex items-center gap-3">
										<div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-sm font-semibold text-gray-600">
										{item.Sender.userName?.charAt(0).toUpperCase()} {/** blast hadshi andir tswira mnba3d */}
										</div>

										<p className="text-sm text-gray-700">
										<span className="font-semibold text-gray-900">
											{item.Sender.userName}
										</span>{" "}
											sent you a friend request
										</p>
									</div>
									<div className="flex gap-2">
										<button className="rounded-lg bg-green-500 hover:bg-green-600 transition-colors px-3 py-1.5 text-sm font-medium text-white"
										onClick={() =>
										{
											if (socket && currentUser) {
												// console.error("Emitting newFriendRequest with : ", currentUser, item.Sender);
												socket.emit("newFriendRequest", {
													notifReceiver: currentUser.id,
													sender: item.Sender,
												});
											}
                                            // handle accept request
										}}>                        
										Accept
										</button>
										<button className="rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors px-3 py-1.5 text-sm font-medium text-gray-700"
                                        onClick={()=>
                                        {
                                            // handleClick() handle refuse request
                                        }}>
										Refuse
										</button>
									</div>
								</div>							
							</div>
						) : ( item.type === "FRIEND_ACCEPTED") ? (
							<div key={item.id ?? index} className="text-white">
								<div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm hover:shadow-md transition-shadow border border-gray-100 cursor-pointer">
									<div className="flex items-center gap-3">
										<div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
											{item.Sender.userImage ? (
												<img
													src={item.Sender.userImage}
													alt={`${item.Sender.userName} avatar`}
													className="h-10 w-10 rounded-full object-cover"
												/>
											) : (
                                                item.Sender?.userName ? item.Sender.userName.charAt(0).toUpperCase() : ''
											)}
										</div>
										<p className="text-sm text-gray-700">
											<span className="font-semibold text-gray-900">
												{item.Sender.userName}
											</span>{" "}
											is now your friend
										</p>
									</div>
								</div>							</div>
						) : ( item.type === "NEW_FOLLOWER") ? (
							<div key={item.id ?? index} className="text-white">
								<div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm hover:shadow-md transition-shadow border border-gray-100 cursor-pointer">
									<div className="flex items-center gap-3">
										<div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
											{item.Sender.userImage ? (
												<img
													src={item.Sender.userImage}
													alt={`${item.Sender.userName} avatar`}
													className="h-10 w-10 rounded-full object-cover"
												/>
											) : (
                                                item.Sender?.userName ? item.Sender.userName.charAt(0).toUpperCase() : ''
											)}
										</div>
										<p className="text-sm text-gray-700">
											<span className="font-semibold text-gray-900">
												{item.Sender.userName}
											</span>{" "}
											is following you
										</p>
									</div>
								</div>
							</div>
						) : ( item.type === "NEW_UNFOLLOWER") ? (
							<div key={item.id ?? index} className="text-white">
								<div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm hover:shadow-md transition-shadow border border-gray-100 cursor-pointer">
									<div className="flex items-center gap-3">
										<div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
											{item.Sender.userImage ? (
												<img
													src={item.Sender.userImage}
													alt={`${item.Sender.userName} avatar`}
													className="h-10 w-10 rounded-full object-cover"
												/>
											) : (
                                                item.Sender?.userName ? item.Sender.userName.charAt(0).toUpperCase() : ''
											)}
										</div>
										<p className="text-sm text-gray-700">
											<span className="font-semibold text-gray-900">
												{item.Sender.userName}
											</span>{" "}
											unfollowed you
										</p>
									</div>
							</div>
							</div>
						) : (<></>)                    
					))
				)}
			</div>
		);
}

