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
    },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(notifications);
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
