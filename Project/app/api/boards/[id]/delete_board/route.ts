// app/api/boards/[id]/route.ts

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/user.service";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { id } = await params;

  const board = await prisma.board.findUnique({
    where: { id },
    select: { userId: true },
  });

  if (!board || board.userId !== currentUser.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  await prisma.board.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
