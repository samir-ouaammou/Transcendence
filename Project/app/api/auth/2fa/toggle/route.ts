import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies } from "@/lib/user.service";

export async function POST(req: NextRequest) {
  try {
    const userId = await getUserIdFromCookies();
    if (!userId) {
      return NextResponse.json({ success: false, message: "Unauthorized" });
    }
    const { enable } = await req.json();

    if (typeof enable !== "boolean") {
      return NextResponse.json(
        { success: false, message: "Invalid data" },
        { status: 400 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 },
      );
    }

    if (!enable) {
      await prisma.user.update({
        where: { id: userId },
        data: {
          twoFAEnabled: false,
          twoFASecret: null,
        },
      });

      return NextResponse.json({
        success: true,
        message: "2FA disabled",
      });
    }

    await prisma.user.update({
      where: { id: userId },
      data: {
        twoFAEnabled: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "2FA enabled",
    });
  } catch (error: any) {
    console.error("2FA toggle error:", error);

    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 },
    );
  }
}
