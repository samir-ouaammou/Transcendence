import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generatePasswordToken } from "../utils/generateToken";
import { sendForgotPasswordToken } from "../utils/mail";

export async function POST(request: NextRequest) {
  const { email } = await request.json();

  if (!email) {
    return NextResponse.json(
      { success: false, message: "Email is required" },
      { status: 400 },
    );
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Something went wrong. Please try again." },
      { status: 200 },
    );
  }

  const tokenData = await generatePasswordToken(email);

  await sendForgotPasswordToken(email, tokenData.token);

  return NextResponse.json(
    { success: true, message: "Request sent. Check your email." },
    { status: 200 },
  );
}
