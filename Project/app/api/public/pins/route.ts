import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateApiKey } from "@/lib/apiKey";
import { rateLimit } from "@/lib/rateLimit";

export async function GET(req: NextRequest) {
  try {
    // 🚦 Rate limit
    const ip = req.headers.get("x-forwarded-for") || "unknown";

    if (!rateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429 }
      );
    }

    if (!validateApiKey(req)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);

    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const boardId = searchParams.get("boardId");

    const skip = (page - 1) * limit;

    const pins = await prisma.pin.findMany({
      where: boardId ? { boardId } : {},
      take: limit,
      skip: skip,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        title: true,
        imageUrl: true,
        createdAt: true,
        boardId: true,
        user: {
          select: {
            username: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json(pins);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch pins" },
      { status: 500 }
    );
  }
}