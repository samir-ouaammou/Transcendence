import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies } from "@/lib/user.service";

// GET - Get unread notification count
export async function GET() {
  const userId = await getUserIdFromCookies();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const count = await prisma.notification.count({
    where: {
      userId: userId,
      read: false,
    },
  });

  return Response.json({ count });
}
