import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    await prisma.user.updateMany({
      data: { isOnline: false },
    });
    return Response.json({
      success: true,
      message: "All users set to offline",
    });
  } catch (error) {
    console.error("Failed to reset online status:", error);
    return Response.json(
      { success: false, error: "Failed to reset" },
      { status: 500 },
    );
  }
}
