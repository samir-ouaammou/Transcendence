import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies } from "@/lib/user.service";
import { NextResponse } from "next/server";
import { pusherServer } from "@/lib/pusher";

export async function POST(req: Request) {
  const { content, pinId, parentId } = await req.json();

  const userId = await getUserIdFromCookies();

  if (!userId) {
    return NextResponse.json(
      { error: "You must be logged in to comment" },
      { status: 401 },
    );
  }

  try {
    const createdComment = await prisma.comment.create({
      data: {
        content: content,
        userId: userId,
        pinId: pinId,
        parentId: parentId || null,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            image: true,
          },
        },
        likeComments: true,
        _count: {
          select: {
            likeComments: true,
            replies: true,
          },
        },
      },
    });

    const pin = await prisma.pin.findUnique({
      where: { id: pinId },
      select: { userId: true },
    });
    if (pin && pin.userId !== userId) {
      await prisma.notification.create({
        data: {
          type: "COMMENT",
          userId: pin.userId,
          fromUserId: userId,
          pinId: pinId,
        },
      });
    }
    if (parentId) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: parentId },
        select: { userId: true },
      });
      if (
        parentComment &&
        parentComment.userId !== userId &&
        parentComment.userId !== pin?.userId
      ) {
        await prisma.notification.create({
          data: {
            type: "COMMENT",
            userId: parentComment.userId,
            fromUserId: userId,
            pinId: pinId,
          },
        });
      }
    }

    const allLike = await prisma.comment.count({ where: { pinId: pinId } });

    void pusherServer
      .trigger("pin-interaction", "pin-Comment", {
        pinId: pinId,
        newLikeCount: allLike,
        comment: {
          ...createdComment,
          parentId: createdComment.parentId,
          replies: [],
        },
        userId: userId,
      })
      .catch((error) => {
        console.error("Pusher trigger failed for comment", error);
      });

    return NextResponse.json({
      status: 200,
      comment: createdComment,
      Comment: createdComment,
      allLike: allLike,
    });
  } catch (error) {
    console.log("error while creating comment section: ", error);
    return NextResponse.json(
      { error: "Failed to create comment" },
      { status: 500 },
    );
  }
}
