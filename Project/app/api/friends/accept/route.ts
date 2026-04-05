import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies } from "@/lib/user.service";

export async function POST(req: Request) {
  const currentUserId = await getUserIdFromCookies();
  if (!currentUserId) return new Response("Unauthorized", { status: 401 });

  const { fromUserId } = await req.json();
  if (!fromUserId)
    return new Response("fromUserId is required", { status: 400 });

  // Find the friendship by user pair — this always works regardless of stale friendshipIds
  // The requester is fromUserId, the accepter is currentUserId
  const friendship = await prisma.friendship.findFirst({
    where: {
      OR: [
        { userAId: fromUserId, userBId: currentUserId },
        { userAId: currentUserId, userBId: fromUserId },
      ],
      requestedById: fromUserId, // must have been requested by the sender
    },
  });

  if (!friendship) {
    return new Response("Friend request not found", { status: 404 });
  }

  // If already accepted, return success (idempotent)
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

  // Update the friendship status to ACCEPTED
  const updatedFriendship = await prisma.friendship.update({
    where: { id: friendship.id },
    data: { status: "ACCEPTED" },
  });

  // Mark ALL friend request notifications from this person as read
  await prisma.notification.updateMany({
    where: {
      userId: currentUserId,
      fromUserId: fromUserId,
      type: "FRIEND_REQUEST",
    },
    data: { read: true },
  });

  // Notify the requester that their friend request was accepted
  // Use findFirst + create/update (upsert fails with null in compound unique input)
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
          userId: fromUserId,           // the person who sent the request
          fromUserId: currentUserId,    // the person who accepted
          friendshipId: updatedFriendship.id,
        },
      });
    }
  } catch {
    // Ignore duplicate notification errors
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

