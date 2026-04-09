import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const cookieStore = await cookies();

    const userIdCookie = cookieStore.get("userId");
    const userId = userIdCookie?.value;

    if (userId) {
      await prisma.user
        .update({
          where: { id: userId },
          data: { isOnline: false },
        })
        .catch(() => {});
    }

    cookieStore.delete("jwtToken");
    cookieStore.delete("userId");
    cookieStore.delete("User");
    cookieStore.delete("twoFALoginToken");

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
