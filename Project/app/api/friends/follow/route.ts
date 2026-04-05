import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies } from "@/lib/user.service";

export async function POST(req: Request) {
  const currentUserId = await getUserIdFromCookies();

  if (!currentUserId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { userId } = await req.json();
  if (currentUserId === userId) {
    return new Response("Can't follow yourself", { status: 400 });
  }

  // Check if already following
  const existingFollow = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: currentUserId,
        followingId: userId,
      },
    },
  });

  // Only create follow if not already following
  if (!existingFollow) {
    const follow = await prisma.follow.create({
      data: {
        followerId: currentUserId,
        followingId: userId,
      },
    });

    // Create notification for the user being followed
    await prisma.notification.create({
      data: {
        type: "NEW_FOLLOWER",
        userId: userId, // Person being followed receives notification
        fromUserId: currentUserId, // Person who followed
      },
    });

    return Response.json(follow);
  }

  return Response.json({ message: "Already following" });
}

export async function DELETE(req: Request) {
  const currentUserId = await getUserIdFromCookies();
  if (!currentUserId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { userId } = await req.json();
  if (!userId) {
    return new Response("userId is a must", { status: 400 });
  }

  try {
    // Delete the follow relationship
    await prisma.follow.delete({
      where: {
        followerId_followingId: {
          followerId: currentUserId,
          followingId: userId,
        },
      },
    }).catch(() => {
      // Ignore if follow doesn't exist
    });

    // Delete the follow notification if exists
    await prisma.notification.deleteMany({
      where: {
        type: "NEW_FOLLOWER",
        userId: userId,
        fromUserId: currentUserId,
      },
    });

    // Also remove any friendship between the two users
    await prisma.friendship.deleteMany({
      where: {
        OR: [
          { userAId: currentUserId, userBId: userId },
          { userAId: userId, userBId: currentUserId },
        ],
      },
    });

    return Response.json({
      success: true,
      isFollowing: false,
      friendStatus: "none",
      friendshipId: null,
    });
  } catch (err: any) {
    console.error("Unfollow error:", err);
    return new Response("Failed to unfollow", { status: 500 });
  }
}
