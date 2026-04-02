import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/user.service";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { friendshipId } = await req.json();
  if (!friendshipId)
    return new Response("friendshipId is a must", { status: 400 });

  const friendship = await prisma.friendship.update({
    where: { id: friendshipId },
    data: { status: "ACCEPTED" },
  });

  return new Response(
    JSON.stringify({
      friendStatus: "accepted",
      requestType: null,
      friendshipId: friendship.id,
    }),
    { status: 200 },
  );
}
