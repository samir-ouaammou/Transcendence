import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/user.service";

export async function POST(req: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { userId } = await req.json();
  if (user.id === userId) {
    return new Response("Can't follow yourself", { status: 400 });
  }

  const follow = await prisma.follow.upsert({
    where: {
      followerId_followingId: {
        followerId: user.id,
        followingId: userId,
      },
    },
    update: {},
    create: {
      followerId: user.id,
      followingId: userId,
    },
  });

  return Response.json(follow);
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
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
          followerId: user.id,
          followingId: userId,
        },
      },
    }).catch(() => {
      // Ignore if follow doesn't exist
    });

    // Also remove any friendship between the two users
    await prisma.friendship.deleteMany({
      where: {
        OR: [
          { userAId: user.id, userBId: userId },
          { userAId: userId, userBId: user.id },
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
