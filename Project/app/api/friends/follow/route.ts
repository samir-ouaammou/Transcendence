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
    await prisma.follow.delete({
      where: {
        followerId_followingId: {
          followerId: user.id,
          followingId: userId,
        },
      },
    });

    return Response.json({
      success: true,
      isFollowing: false,
    });
  } catch (err: any) {
    if (err?.code === "P2025") {
      return Response.json({
        success: true,
        isFollowing: false,
      });
    }
    return new Response("Failed to unfollow", { status: 500 });
  }
}
