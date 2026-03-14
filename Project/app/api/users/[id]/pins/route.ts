import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: userId } = await params;

  console.log("Fetch piiiiiiiins:", userId);

  const pins = await prisma.pin.findMany({
    where: {
      userId: userId,
    },
    include: {
      board: {
        select: {
          id: true,
          title: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  console.log(`${pins.length} pins user ${userId}`);

  return NextResponse.json(pins);
}