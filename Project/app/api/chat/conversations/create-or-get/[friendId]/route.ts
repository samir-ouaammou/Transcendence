import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/user.service";

// Helper function to check if two users are friends
async function areUsersFriends(userId1: string, userId2: string): Promise<boolean> {
  const friendship = await prisma.friendship.findFirst({
    where: {
      OR: [
        { userAId: userId1, userBId: userId2, status: "ACCEPTED" },
        { userAId: userId2, userBId: userId1, status: "ACCEPTED" },
      ],
    },
  });
  return !!friendship;
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ friendId: string }> },
) {
  const { friendId } = await params;
  console.log("FriendId:", friendId);

  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json(
      { error: "Unauthorized", message: "You must be logged in" },
      { status: 401 }
    );
  }

  // Check if users are friends
  const areFriends = await areUsersFriends(currentUser.id, friendId);
  if (!areFriends) {
    return NextResponse.json(
      { error: "Forbidden", message: "You can only message friends" },
      { status: 403 }
    );
  }

  const conversation = await prisma.conversation.findFirst({
    where: {
      AND: [
        { participants: { some: { userId: currentUser.id } } },
        { participants: { some: { userId: friendId } } },
      ],
    },
    include: { participants: true },
  });

  if (!conversation) {
    const newConversation = await prisma.conversation.create({
      data: {
        participants: {
          create: [{ userId: currentUser.id }, { userId: friendId }],
        },
      },
      include: { participants: true },
    });

    return NextResponse.json({ conversationId: newConversation.id });
  }

  return NextResponse.json({ conversationId: conversation.id });
}

// for testing
export async function GET(
  req: Request,
  { params }: { params: Promise<{ friendId: string }> },
) {
  const { friendId } = await params;
  return new Response(`FriendId: ${friendId}`);
}
