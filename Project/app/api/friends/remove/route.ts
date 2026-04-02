import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/user.service";

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { friendshipId } = await req.json();
  if (!friendshipId)
    return new Response("friendshipId is required", { status: 400 });

  await prisma.friendship.delete({
    where: { id: friendshipId },
  });

  return new Response(
    JSON.stringify({
      friendStatus: "none",
      requestType: null,
      friendshipId: null,
    }),
    { status: 200 },
  );
}
