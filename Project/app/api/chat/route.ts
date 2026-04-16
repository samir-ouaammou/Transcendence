import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/user.service";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json(
      { error: "Unauthorized", message: "Not logged in." },
      { status: 401 },
    );
  }

  const conversations = await prisma.conversation.findMany({
    where: {
      participants: {
        some: { userId: currentUser.id },
      },
    },
    include: {
      participants: {
        include: {
          user: true,
        },
      },
      _count: {
        select: {
          messages: {
            where: {
              senderId: { not: currentUser.id },
            },
          },
        },
      },
    },
    orderBy: {
      lastMessageAt: "desc",
    },
  });

  const chats = conversations.map(
    (conv: {
      id: string;
      participants: Array<{ userId: string } & Record<string, unknown>>;
      lastMessageText: string | null;
      lastMessageAt: Date | null;
      _count: { messages: number };
    }) => {
      const other = conv.participants.find(
        (p: { userId: string }) => p.userId !== currentUser.id,
      );

      if (!other) return null;

      return {
        id: conv.id,
        user: other,
        lastMessageText: conv.lastMessageText,
        lastMessageAt: conv.lastMessageAt,
        unreadCount: conv._count.messages,
      };
    },
  );

  return NextResponse.json(chats);
}
