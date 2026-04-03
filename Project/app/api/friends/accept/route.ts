import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies } from "@/lib/user.service";

export async function POST(req: Request) {
  const currentUserId = await getUserIdFromCookies();
  if (!currentUserId) return new Response("Unauthorized", { status: 401 });

  const { friendshipId } = await req.json();
  if (!friendshipId)
    return new Response("friendshipId is a must", { status: 400 });

  const friendship = await prisma.friendship.update({
    where: { id: friendshipId },
    data: { status: "ACCEPTED" },
  });

  // Mark the friend request notification as read
  await prisma.notification.updateMany({
    where: {
      friendshipId: friendshipId,
      type: "FRIEND_REQUEST",
    },
    data: { read: true },
  });

  // Notify the person who sent the request that it was accepted
  await prisma.notification.create({
    data: {
      type: "FRIEND_ACCEPTED",
      userId: friendship.requestedById, // The person who sent the original request
      fromUserId: currentUserId, // The person who accepted
      friendshipId: friendship.id,
    },
  });

  return new Response(
    JSON.stringify({
      friendStatus: "accepted",
      requestType: null,
      friendshipId: friendship.id,
    }),
    { status: 200 },
  );
}
