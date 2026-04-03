import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies } from "@/lib/user.service";

export async function POST(req: Request) {
  const currentUserId = await getUserIdFromCookies();
  if (!currentUserId) return new Response("Unauthorized", { status: 401 });

  const { userId } = await req.json();
  if (currentUserId === userId)
    return new Response("Cannot friend yourself", { status: 400 });

  const existing = await prisma.friendship.findFirst({
    where: {
      OR: [
        { userAId: currentUserId, userBId: userId },
        { userAId: userId, userBId: currentUserId },
      ],
    },
  });

  if (existing) {
    return new Response(
      JSON.stringify({
        friendStatus: existing.status === "ACCEPTED" ? "accepted" : "pending",
        requestType: existing.requestedById === currentUserId ? "sent" : "received",
        friendshipId: existing.id,
      }),
      { status: 200 },
    );
  }

  const friendship = await prisma.friendship.create({
    data: {
      userAId: currentUserId,
      userBId: userId,
      status: "PENDING",
      requestedById: currentUserId,
    },
  });

  // Create notification for the recipient
  await prisma.notification.create({
    data: {
      type: "FRIEND_REQUEST",
      userId: userId, // The person receiving the notification
      fromUserId: currentUserId, // The person who sent the request
      friendshipId: friendship.id,
    },
  });

  return new Response(
    JSON.stringify({
      friendStatus: "pending",
      requestType: "sent",
      friendshipId: friendship.id,
    }),
    { status: 200 },
  );
}

export async function DELETE(req: Request) {
  const currentUserId = await getUserIdFromCookies();
  if (!currentUserId) return new Response("Unauthorized", { status: 401 });

  const { userId } = await req.json();
  if (!userId) return new Response("userId is required", { status: 400 });

  const friendship = await prisma.friendship.findFirst({
    where: {
      OR: [
        { userAId: currentUserId, userBId: userId, status: "PENDING" },
        { userAId: userId, userBId: currentUserId, status: "PENDING" },
      ],
    },
  });

  if (!friendship) {
    return new Response("No pending request found", { status: 404 });
  }

  // Delete any notifications related to this friend request
  await prisma.notification.deleteMany({
    where: {
      friendshipId: friendship.id,
    },
  });

  await prisma.friendship.delete({ where: { id: friendship.id } });

  return new Response(
    JSON.stringify({
      friendStatus: "none",
      requestType: null,
      friendshipId: null,
    }),
    { status: 200 },
  );
}
