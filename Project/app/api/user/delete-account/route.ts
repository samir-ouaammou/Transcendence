import { getUserIdFromCookies } from "@/lib/user.service";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

export async function DELETE() {
  try {
    const userId = await getUserIdFromCookies();
    if (!userId) {
      return NextResponse.json({ success: false, message: "Unauthorized" });
    }

    await prisma.user.delete({
      where: { id: userId },
    });

    const cookieStore = await cookies();
    cookieStore.delete("jwtToken");

    return NextResponse.json({
      success: true,
      message: "Account deleted successfully",
    });
  } catch (error) {
    console.error("Delete account error:", error);
    return NextResponse.json({
      success: false,
      message: "Internal server error",
    });
  }
}
