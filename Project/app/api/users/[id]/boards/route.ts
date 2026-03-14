import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  const userId = params.id;

  console.log("user id:", userId); 

  const boards = await prisma.board.findMany({
    where: {
      userId: userId,
    },
    include: {
      pins: {
        select: {
          id: true,
          imageUrl: true,
        },
        take: 4,
      },
      _count: {
        select: {
          pins: true,
        },
      },
    },
  });

  console.log("boards count:", boards.length);

  return NextResponse.json(boards);
}