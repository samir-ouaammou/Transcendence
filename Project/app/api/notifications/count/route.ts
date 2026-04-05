import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies } from "@/lib/user.service";

// GET - Get unread notification count
export async function GET() {
  const userId = await getUserIdFromCookies();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  // Fetch all unread notifications and deduplicate (same logic as GET /api/notifications)
  // because PostgreSQL NULLs bypass the @@unique constraint allowing DB duplicates
  const all = await prisma.notification.findMany({
    where: { userId: userId, read: false },
    select: { type: true, fromUserId: true, friendshipId: true, pinId: true },
  });

  const seen = new Set<string>();
  let count = 0;
  for (const n of all) {
    const key =
      n.type === "LIKE" || n.type === "COMMENT"
        ? `${n.type}-${n.fromUserId}-${n.pinId ?? "null"}`
        : `${n.type}-${n.fromUserId}`;
    if (!seen.has(key)) {
      seen.add(key);
      count++;
    }
  }

  return Response.json({ count });
}
