import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/user.service";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const targetId = searchParams.get("targetId");

  if (!targetId) {
    return NextResponse.json(
      { error: "targetId is required" },
      { status: 400 },
    );
  }

  if (currentUser.id === targetId) {
    return NextResponse.json({
      friendStatus: "none",
      requestType: null,
      isFollowing: false,
      friendshipId: null,
    });
  }

  try {
    const follow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: currentUser.id,
          followingId: targetId,
        },
      },
    });

    const friendship = await prisma.friendship.findFirst({
      where: {
        OR: [
          { userAId: currentUser.id, userBId: targetId },
          { userAId: targetId, userBId: currentUser.id },
        ],
      },
      select: { id: true, status: true, requestedById: true },
    });

    let friendStatus: "none" | "pending" | "accepted" = "none";
    let requestType: "sent" | "received" | null = null;
    let friendshipId: string | null = null;

    if (friendship) {
      friendshipId = friendship.id;
      if (friendship.status === "PENDING") {
        friendStatus = "pending";
        requestType =
          friendship.requestedById === currentUser.id ? "sent" : "received";
      } else if (friendship.status === "ACCEPTED") {
        friendStatus = "accepted";
        requestType = null;
      }
    }

    return NextResponse.json({
      friendStatus,
      requestType,
      isFollowing: !!follow,
      friendshipId,
    });
  } catch (error) {
    console.error("Relationship fetch error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
