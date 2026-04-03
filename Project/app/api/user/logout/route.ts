import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const cookieStore = await cookies();
    
    // Get userId before deleting cookies to set offline status
    const userIdCookie = cookieStore.get("userId");
    const userId = userIdCookie?.value;
    
    // Set user offline in database
    if (userId) {
      await prisma.user.update({
        where: { id: userId },
        data: { isOnline: false }
      }).catch(() => {
        // Ignore errors if user not found
      });
    }
    
    cookieStore.delete("jwtToken");
    cookieStore.delete("userId");
    cookieStore.delete("User");

    return NextResponse.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: "Something went wrong",
    });
  }
}
