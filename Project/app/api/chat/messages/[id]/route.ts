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
  { params }: { params: { id: string } },
) {
  const { id: conversationId } = await params;
  const currentUser = await getCurrentUser();

  const participant = await checkParticipant(currentUser.id, conversationId);
  if (!participant) {
    return NextResponse.json(
      {
        error: "Forbidden",
        message: "Not allowed to enter this conversation.",
      },
      { status: 403 },
    );
  }

  // Fetch messages
  const messages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
    include: { sender: { select: { id: true, username: true, image: true } } },
  });

  // fetch conversation participants
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      participants: {
        include: {
          user: { select: { id: true, username: true, image: true } },
        },
      },
    },
  });

  if (!conversation) {
    return NextResponse.json(
      { error: "NotFound", message: "Conversation not found" },
      { status: 404 },
    );
  }

  // get friend info (the other participant)
  const friend = conversation.participants.find(
    (p) => p.user.id !== currentUser.id,
  );

  return NextResponse.json({
    messages,
    conversationId,
    friend: friend?.user || null,
  });
}

export async function POST(
  req: Request,
  { params }: { params: { id: string } },
) {
  const { id: conversationId } = await params;
  const currentUser = await getCurrentUser();
  const body = await req.json();
  const { content } = body;

  const participant = await checkParticipant(currentUser.id, conversationId);
  if (!participant) {
    return NextResponse.json(
      {
        error: "Forbidden",
        message: "Not allowed to enter this conversation.",
      },
      { status: 403 },
    );
  }

  const newMessage = await prisma.message.create({
    data: {
      conversationId,
      senderId: currentUser.id,
      content,
    },
    include: { sender: true },
  });

  await prisma.conversation.update({
    where: { id: conversationId },
    data: {
      lastMessageText: content,
      lastMessageAt: new Date(),
      lastMessageSenderId: currentUser.id,
    },
  });

  return NextResponse.json(newMessage);
}
