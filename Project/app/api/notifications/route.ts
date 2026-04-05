import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies } from "@/lib/user.service";

// GET - Fetch all notifications for current user
export async function GET() {
  const userId = await getUserIdFromCookies();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const notifications = await prisma.notification.findMany({
    where: { userId: userId },
    include: {
      fromUser: {
        select: {
          id: true,
          username: true,
          name: true,
          image: true,
        },
      },
      pin: {
        select: {
          id: true,
          imageUrl: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const seen = new Set<string>();
  const idsToDelete: string[] = [];
  const deduplicated = notifications.filter((n) => {
    const key =
      n.type === "LIKE" || n.type === "COMMENT"
        ? `${n.type}-${n.fromUserId}-${n.pinId ?? "null"}`
        : `${n.type}-${n.fromUserId}`;

    if (seen.has(key)) {
      idsToDelete.push(n.id); // mark duplicate for cleanup
      return false;
    }
    seen.add(key);
    return true;
  });

  // Auto-clean duplicate records from DB in the background (fire and forget)
  if (idsToDelete.length > 0) {
    prisma.notification
      .deleteMany({ where: { id: { in: idsToDelete } } })
      .catch((e) => console.error("Failed to cleanup duplicate notifications:", e));
  }

  return Response.json(deduplicated);
}



// PATCH - Mark notifications as read
export async function PATCH(req: Request) {
  const userId = await getUserIdFromCookies();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { notificationIds, markAll } = await req.json();

  if (markAll) {
    await prisma.notification.updateMany({
      where: { userId: userId, read: false },
      data: { read: true },
    });
  } else if (notificationIds && notificationIds.length > 0) {
    await prisma.notification.updateMany({
      where: {
        id: { in: notificationIds },
        userId: userId,
      },
      data: { read: true },
    });
  }

  return Response.json({ success: true });
}

// DELETE - Delete a notification
export async function DELETE(req: Request) {
  const userId = await getUserIdFromCookies();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { notificationId } = await req.json();

  if (!notificationId) {
    return new Response("notificationId is required", { status: 400 });
  }

  await prisma.notification.delete({
    where: {
      id: notificationId,
      userId: userId,
    },
  });

  return Response.json({ success: true });
}
