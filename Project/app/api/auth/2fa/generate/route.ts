import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies } from "@/lib/user.service";
import speakeasy from "speakeasy";
import QRCode from "qrcode";

export async function POST() {
  try {
    const userId = await getUserIdFromCookies();
    if (!userId) {
      return NextResponse.json({ success: false, message: "Unauthorized" });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    if (user?.twoFAEnabled) {
      return NextResponse.json({
        success: false,
        message: "2FA already enabled",
      });
    }

    const secret = speakeasy.generateSecret({
      length: 20,
      name: "PinSpace",
    });
    await prisma.user.update({
      where: { id: userId },
      data: {
        twoFASecret: secret.base32,
        twoFAEnabled: false,
      },
    });

    const qr = await QRCode.toDataURL(secret.otpauth_url ?? "");
    return NextResponse.json({ success: true, qr });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: "Internal server error",
    });
  }
}
