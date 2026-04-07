import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies } from "@/lib/user.service";

export async function POST(req: Request) {
  const currentUserId = await getUserIdFromCookies();
  if (!currentUserId) return new Response("Unauthorized", { status: 401 });

  const { fromUserId } = await req.json();
  if (!fromUserId)
    return new Response("fromUserId is required", { status: 400 });

  
  
  const friendship = await prisma.friendship.findFirst({
    where: {
      OR: [
        { userAId: fromUserId, userBId: currentUserId },
        { userAId: currentUserId, userBId: fromUserId },
      ],
      requestedById: fromUserId, 
    },
  });

  if (!friendship) {
    return new Response("Friend request not found", { status: 404 });
  }

  
  if (friendship.status === "ACCEPTED") {
    return new Response(
      JSON.stringify({
        friendStatus: "accepted",
        requestType: null,
        friendshipId: friendship.id,
      }),
      { status: 200 },
    );
  }

  
  const updatedFriendship = await prisma.friendship.update({
    where: { id: friendship.id },
    data: { status: "ACCEPTED" },
  });

  
  await prisma.notification.deleteMany({
    where: {
      userId: currentUserId,
      fromUserId: fromUserId,
      type: "FRIEND_REQUEST",
    },
  });

  
  
  try {
    const existingNotif = await prisma.notification.findFirst({
      where: {
        userId: fromUserId,
        fromUserId: currentUserId,
        type: "FRIEND_ACCEPTED",
      },
    });

    if (existingNotif) {
      await prisma.notification.update({
        where: { id: existingNotif.id },
        data: { read: false, friendshipId: updatedFriendship.id },
      });
    } else {
      await prisma.notification.create({
        data: {
          type: "FRIEND_ACCEPTED",
          userId: fromUserId,           
          fromUserId: currentUserId,    
          friendshipId: updatedFriendship.id,
        },
      });
    }
  } catch {
    
  }

  return new Response(
    JSON.stringify({
      friendStatus: "accepted",
      requestType: null,
      friendshipId: updatedFriendship.id,
    }),
    { status: 200 },
  );
}

