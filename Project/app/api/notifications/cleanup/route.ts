import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies } from "@/lib/user.service";

// GET - Check for duplicate notifications
export async function GET() {
  const userId = await getUserIdFromCookies();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  // Get all notifications for this user
  const notifications = await prisma.notification.findMany({
    where: { userId: userId },
    orderBy: { createdAt: "desc" },
  });

  // Find duplicates (same type, fromUserId, and optionally friendshipId)
  const seen = new Map<string, string>();
  const duplicateIds: string[] = [];

  for (const notif of notifications) {
    const key = `${notif.type}-${notif.fromUserId}-${notif.friendshipId || ""}`;
    
    if (seen.has(key)) {
      // This is a duplicate, mark for deletion
      duplicateIds.push(notif.id);
    } else {
      // First occurrence, keep it
      seen.set(key, notif.id);
    }
  }

  return Response.json({ 
    total: notifications.length,
    duplicates: duplicateIds.length,
    duplicateIds 
  });
}

// DELETE - Remove duplicate notifications
export async function DELETE() {
  const userId = await getUserIdFromCookies();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  // Get all notifications for this user
  const notifications = await prisma.notification.findMany({
    where: { userId: userId },
    orderBy: { createdAt: "asc" }, // Keep the oldest one
  });

  // Find duplicates (same type, fromUserId, and optionally friendshipId)
  const seen = new Map<string, string>();
  const duplicateIds: string[] = [];

  for (const notif of notifications) {
    const key = `${notif.type}-${notif.fromUserId}-${notif.friendshipId || ""}-${notif.pinId || ""}`;
    
    if (seen.has(key)) {
      // This is a duplicate, mark for deletion
      duplicateIds.push(notif.id);
    } else {
      // First occurrence, keep it
      seen.set(key, notif.id);
    }
  }

  // Delete all duplicates
  if (duplicateIds.length > 0) {
    await prisma.notification.deleteMany({
      where: {
        id: { in: duplicateIds },
      },
    });
  }

  return Response.json({ 
    deleted: duplicateIds.length,
    message: `Removed ${duplicateIds.length} duplicate notifications` 
  });
}
