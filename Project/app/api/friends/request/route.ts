import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/user.service";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { userId } = await req.json();
  if (user.id === userId)
    return new Response("Cannot friend yourself", { status: 400 });

  const existing = await prisma.friendship.findFirst({
    where: {
      OR: [
        { userAId: user.id, userBId: userId },
        { userAId: userId, userBId: user.id },
      ],
    },
  });

  if (existing) {
    return new Response(
      JSON.stringify({
        friendStatus: "pending",
        requestType: existing.requestedById === user.id ? "sent" : "received",
        friendshipId: existing.id,
      }),
      { status: 200 },
    );
  }

  const friendship = await prisma.friendship.create({
    data: {
      userAId: user.id,
      userBId: userId,
      status: "PENDING",
      requestedById: user.id,
    },
  });

  return new Response(
    JSON.stringify({
      friendStatus: "pending",
      requestType: "sent",
      friendshipId: friendship.id,
    }),
    { status: 200 },
  );
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { userId } = await req.json();
  if (!userId) return new Response("userId is required", { status: 400 });

  const friendship = await prisma.friendship.findFirst({
    where: {
      OR: [
        { userAId: user.id, userBId: userId, status: "PENDING" },
        { userAId: userId, userBId: user.id, status: "PENDING" },
      ],
    },
  });

  if (!friendship) {
    return new Response("No pending request found", { status: 404 });
  }
  await prisma.friendship.delete({ where: { id: friendship.id } });

  return new Response(
    JSON.stringify({
      friendStatus: "none",
      requestType: null,
      friendshipId: null,
    }),
    { status: 200 },
  );
}
