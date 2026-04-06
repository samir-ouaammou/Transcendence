// messages counter
import { getCurrentUser } from "@/lib/user.service";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function checkParticipant(userId: string, conversationId: string) {
  return prisma.conversationParticipant.findFirst({
    where: { conversationId, userId },
  });
}
export async function GET(
  req: Request,
  { params }: { params: Promise<{ conversationId: string }> },
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json(
      { error: "Unauthorized", message: "Not logged in." },
      { status: 401 },
    );
  }
  const { conversationId } = await params;

  const participant = await checkParticipant(currentUser.id, conversationId);
  if (!participant) {
    return NextResponse.json(
      { error: "Forbidden", message: "Not allowed." },
      { status: 403 },
    );
  }

  const unreadMessages = await prisma.message.count({
    where: {
      conversationId: conversationId,
      senderId: { not: currentUser.id },
      read: false,
    },
  });

  return NextResponse.json({ conversationId, unreadMessages });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ conversationId: string }> },
) {
  const { conversationId } = await params;
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json(
      { error: "Unauthorized", message: "Not logged in." },
      { status: 401 },
    );
  }

  await prisma.message.updateMany({
    where: {
      conversationId: conversationId,
      senderId: { not: currentUser.id },
      read: false,
    },
    data: { read: true },
  });

  return NextResponse.json({ success: true, conversationId });
}
