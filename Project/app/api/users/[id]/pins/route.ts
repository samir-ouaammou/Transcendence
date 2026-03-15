import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: userId } = await params;

  console.log("Fetching pins for user:", userId);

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

  console.log(`Found ${pins.length} pins for user ${userId}`);

  return NextResponse.json(pins);
}