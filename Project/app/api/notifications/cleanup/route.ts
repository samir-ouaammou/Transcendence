import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies } from "@/lib/user.service";


export async function GET() {
  const userId = await getUserIdFromCookies();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  
  const notifications = await prisma.notification.findMany({
    where: { userId: userId },
    orderBy: { createdAt: "desc" },
  });

  
  const seen = new Map<string, string>();
  const duplicateIds: string[] = [];

  for (const notif of notifications) {
    const key = `${notif.type}-${notif.fromUserId}-${notif.friendshipId || ""}`;
    
    if (seen.has(key)) {
      
      duplicateIds.push(notif.id);
    } else {
      
      seen.set(key, notif.id);
    }
  }

  return Response.json({ 
    total: notifications.length,
    duplicates: duplicateIds.length,
    duplicateIds 
  });
}


export async function DELETE() {
  const userId = await getUserIdFromCookies();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  
  const notifications = await prisma.notification.findMany({
    where: { userId: userId },
    orderBy: { createdAt: "asc" }, 
  });

  
  const seen = new Map<string, string>();
  const duplicateIds: string[] = [];

  for (const notif of notifications) {
    const key = `${notif.type}-${notif.fromUserId}-${notif.friendshipId || ""}-${notif.pinId || ""}`;
    
    if (seen.has(key)) {
      
      duplicateIds.push(notif.id);
    } else {
      
      seen.set(key, notif.id);
    }
  }

  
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
