import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/user.service";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const friendships = await prisma.friendship.findMany({
    where: {
      status: "ACCEPTED",
      OR: [{ userAId: user.id }, { userBId: user.id }],
    },
    include: {
      userA: true,
      userB: true,
    },
  });

  const friends = friendships.map(
    (f: { userAId: string; userBId: string } & Record<string, unknown>) =>
      f.userAId === user.id ? f.userB : f.userA,
  );

  return Response.json(friends);
}
