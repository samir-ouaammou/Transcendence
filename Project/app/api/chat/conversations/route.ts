import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/user.service";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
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
        include: { user: { select: { id: true, username: true } } },
      },
    },
  });

  return NextResponse.json(conversations);
}
