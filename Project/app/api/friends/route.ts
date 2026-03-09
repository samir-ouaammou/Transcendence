

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";


export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user?.id) {
      return new Response("Unauthorized", { status: 401 });
    }

    const friendships = await prisma.friendship.findMany({
      where: {
        status: "ACCEPTED",
        OR: [
          { userAId: user.id },
          { userBId: user.id },
        ],
      },
      include: {
        userA: {
          select: {
            id: true,
            username: true,
            name: true,
            image: true,
            email: true,
            isOnline: true,
          },
        },
        userB: {
          select: {
            id: true,
            username: true,
            name: true,
            image: true,
            email: true,
            isOnline: true,
          },
        },
      },
    });

    const friends = friendships.map((f: any) =>
      f.userAId === user.id ? f.userB : f.userA
    );

    return Response.json(friends);
  } catch (error) {
    console.error("Friends API Error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}