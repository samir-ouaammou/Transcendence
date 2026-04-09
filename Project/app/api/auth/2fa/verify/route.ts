import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import speakeasy from "speakeasy";
import { generateToken } from "../../utils/generateToken";
import { JWTPayload } from "../../utils/types";
import { getCurrentUser } from "@/lib/user.service";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

type TwoFALoginPayload = {
  id?: string;
  purpose?: string;
};

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 },
      );
    }

    const currentUser = await getCurrentUser();

    if (
      currentUser?.id &&
      currentUser.twoFASecret &&
      !currentUser.twoFAEnabled
    ) {
      const verified = speakeasy.totp.verify({
        secret: currentUser.twoFASecret,
        encoding: "base32",
        token: token.trim(),
        window: 1,
      });

      if (!verified) {
        return NextResponse.json(
          { success: false, message: "Invalid code, try again" },
          { status: 400 },
        );
      }

      await prisma.user.update({
        where: { id: currentUser.id },
        data: { twoFAEnabled: true },
      });

      return NextResponse.json(
        { success: true, message: "2FA enabled successfully" },
        { status: 200 },
      );
    }

    let pendingUserId: string | null = null;
    const cookieStore = await cookies();
    const twoFALoginToken = cookieStore.get("twoFALoginToken")?.value;

    if (twoFALoginToken) {
      try {
        const payload = jwt.verify(
          twoFALoginToken,
          process.env.JWT_SECRET!,
        ) as TwoFALoginPayload;

        if (payload?.purpose === "2fa_login" && payload?.id) {
          pendingUserId = payload.id;
        }
      } catch {
        pendingUserId = null;
      }
    }

    if (!pendingUserId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: pendingUserId },
    });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 },
      );
    }

    if (!user.twoFAEnabled || !user.twoFASecret) {
      return NextResponse.json(
        {
          success: false,
          message: "2FA not enabled for this user please try again",
        },
        { status: 400 },
      );
    }

    const verified = speakeasy.totp.verify({
      secret: user.twoFASecret,
      encoding: "base32",
      token: token.trim(),
      window: 1,
    });

    if (!verified) {
      return NextResponse.json(
        { success: false, message: "Invalid 2FA code" },
        { status: 400 },
      );
    }

    const { password, ...safeUser } = user;
    const jwtPayload: JWTPayload = {
      id: user.id,
      isAdmin: user.isAdmin,
      username: user.username as string,
    };
    const jwtToken = generateToken(jwtPayload);

    const response = NextResponse.json(
      { success: true, message: "Login successful!", data: safeUser },
      { status: 200 },
    );

    const cookieOptions = {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    };
    response.cookies.set("jwtToken", jwtToken, cookieOptions);
    response.cookies.set("User", jwtToken, cookieOptions);
    response.cookies.delete("twoFALoginToken");

    return response;
  } catch (error) {
    console.error("2FA verification error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
