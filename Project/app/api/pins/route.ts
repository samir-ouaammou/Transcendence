import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  const ownerId = searchParams.get("ownerId");
  const pageParam = searchParams.get("page");
  const query = searchParams.get("query")?.toLowerCase().trim() || "";
  const sort = searchParams.get("sort") || "";
  const tag = searchParams.get("tag")?.toLowerCase().trim() || "";
  const boardId = searchParams.get("boardId");
  const pinId = searchParams.get("pinId");

  const page = pageParam ? parseInt(pageParam, 10) : 1;
  const take = 10;
  const skip = (page - 1) * take;

  const where: Prisma.PinWhereInput = {};

  if (query) {
    where.OR = [
      { title: { contains: query, mode: "insensitive" } },
      { tags: { has: query } },
    ];
  }

  if (tag) {
    where.tags = { has: tag };
  }

  if (boardId) {
    where.boardId = boardId;
  }

  if (ownerId) {
    where.userId = ownerId;
  }

  if (pinId) {
    where.id = pinId;
  }

  let orderBy: Prisma.PinOrderByWithRelationInput;
  if (sort === "old") {
    orderBy = { createdAt: "asc" };
  } else if (sort === "liked") {
    orderBy = { likes: { _count: "desc" } };
  } else {
    orderBy = { createdAt: "desc" };
  }

  try {
    const pins = await prisma.pin.findMany({
      take,
      skip,
      where,
      orderBy,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            image: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
        likes: userId
          ? {
              where: { userId },
              select: { userId: true },
            }
          : false,
        comments: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                image: true,
              },
            },
            _count: {
              select: { likeComments: true },
            },
            likeComments: {
              select: { userId: true },
            },
          },
          orderBy: {
            createdAt: "asc", // ASC to process parents before children
          },
        },
      },
    });

    const transformedPins = pins.map((pin) => {
      const commentsMap = new Map();
      pin.comments.forEach((c) => {
        commentsMap.set(c.id, { ...c, replies: [] });
      });
      const tree: any[] = [];
      pin.comments.forEach((c) => {
        // Assume schema has parentId available natively because it's selected automatically or via model
        const current = commentsMap.get(c.id);
        const parentId = (c as any).parentId;
        if (parentId) {
          const parent = commentsMap.get(parentId);
          if (parent) {
            parent.replies.push(current);
          } else {
            tree.push(current);
          }
        } else {
          tree.push(current);
        }
      });
      // Reverse tree to preserve descending order of root comments
      tree.reverse();
      return { ...pin, comments: tree };
    });

    return NextResponse.json(transformedPins);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch pins" },
      { status: 500 },
    );
  }
}
