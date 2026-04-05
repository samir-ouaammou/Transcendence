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
  // Use findFirst + create/update instead of upsert because Prisma's compound unique
  // input type doesn't accept null for nullable fields (known Prisma limitation)
  try {
    const existingNotif = await prisma.notification.findFirst({
      where: {
        userId: userId,
        fromUserId: currentUserId,
        type: "FRIEND_REQUEST",
        friendshipId: friendship.id,
        pinId: null,
      },
    });

    if (existingNotif) {
      await prisma.notification.update({
        where: { id: existingNotif.id },
        data: { read: false },
      });
    } else {
      await prisma.notification.create({
        data: {
          type: "FRIEND_REQUEST",
          userId: userId,
          fromUserId: currentUserId,
          friendshipId: friendship.id,
        },
      });
    }
  } catch {
    // Ignore duplicate key errors - notification already exists
    console.log("Notification already exists, skipping creation");
  }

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

  const friendships = await prisma.friendship.findMany({
    where: {
      OR: [
        { userAId: currentUserId, userBId: userId, status: "PENDING" },
        { userAId: userId, userBId: currentUserId, status: "PENDING" },
      ],
    },
  });

  if (friendships.length === 0) {
    // Also try to aggressively delete any leftover friend request notifications
    // from this user just to be absolutely sure the UI clears
    await prisma.notification.deleteMany({
      where: {
        userId: currentUserId,
        fromUserId: userId,
        type: "FRIEND_REQUEST",
      },
    });
    return new Response("No pending request found", { status: 404 });
  }

  const friendshipIds = friendships.map(f => f.id);

  // Delete any notifications related to ALL these friend requests
  await prisma.notification.deleteMany({
    where: {
      OR: [
        { friendshipId: { in: friendshipIds } },
        { userId: currentUserId, fromUserId: userId, type: "FRIEND_REQUEST" } // catch-all for missing relations
      ]
    },
  });

  await prisma.friendship.deleteMany({
    where: { id: { in: friendshipIds } }
  });

  return new Response(
    JSON.stringify({
      friendStatus: "none",
      requestType: null,
      friendshipId: null,
    }),
    { status: 200 },
  );
}
