import { NextRequest, NextResponse } from "next/server";
import { validatedPasswordSchema } from "@/app/api/auth/utils/validationSchema";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const { token, password, confirmPassword } = await request.json();

    const validation = validatedPasswordSchema.safeParse({
      password,
      confirmPassword,
    });
    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: validation.error.issues[0].message },
        { status: 400 },
      );
    }

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Invalid request" },
        { status: 400 },
      );
    }

    const existingToken = await prisma.resetPasswordToken.findUnique({
      where: { token },
    });

    if (!existingToken) {
      return NextResponse.json(
        { success: false, message: "Invalid token" },
        { status: 400 },
      );
    }

    if (existingToken.expires < new Date()) {
      await prisma.resetPasswordToken.delete({
        where: { id: existingToken.id },
      });

      return NextResponse.json(
        { success: false, message: "Token expired" },
        { status: 400 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.update({
      where: { email: existingToken.email },
      data: { password: hashedPassword },
    });

    await prisma.resetPasswordToken.delete({
      where: { id: existingToken.id },
    });

    return NextResponse.json(
      { success: true, message: "Password updated successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
