import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const { id } = params;

    const currentUser = await getCurrentUser();
    const currentUserId = currentUser?.id;
    const isOwnProfile = currentUserId === id;

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        name: true,
        bio: true,
        image: true,
        coverImage: true,
        _count: {
          select: {
            followers: true,
            following: true,
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    const pinsCount = await prisma.pin.count({
      where: {
        board: {
          userId: id,
        },
      },
    });
    
    let isFollowing = false;
    if (currentUserId && !isOwnProfile) {
      const followRecord = await prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: currentUserId,
            followingId: id,
          },
        },
      });
      isFollowing = !!followRecord;
    }

    return NextResponse.json({
      id: user.id,
      username: user.username,
      name: user.name,
      bio: user.bio,
      image: user.image,
      coverImage: user.coverImage || "/covers/cover_30.png",

      pinsCount,
      followersCount: user._count.followers,
      followingCount: user._count.following,

      isFollowing,
      isOwnProfile,
    })

  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch user" },
      { status: 500 }
    )
  }
}