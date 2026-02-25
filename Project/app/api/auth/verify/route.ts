import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setCookie } from "../utils/generateToken";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Invalid token" },
      { status: 400 },
    );
  }

  const existingToken = await prisma.verificationToken.findUnique({
    where: { token },
  });

  if (!existingToken) {
    return NextResponse.json(
      { success: false, message: "Token not found" },
      { status: 400 },
    );
  }

  if (existingToken.expires < new Date()) {
    return NextResponse.json(
      { success: false, message: "Token expired" },
      { status: 400 },
    );
  }

  const user = await prisma.user.update({
    where: { email: existingToken.email },
    data: { emailVerified: new Date() },
  });

  await prisma.verificationToken.delete({
    where: { token },
  });

  const cookie = setCookie({
    id: user.id,
    isAdmin: user.isAdmin,
    username: user.username as string,
  });

  const response = NextResponse.redirect(`${process.env.DOMAIN}`);
  response.headers.set("Set-Cookie", cookie);

  return response;
}
