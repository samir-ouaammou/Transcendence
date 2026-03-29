import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { loginUserSchema } from "../utils/validationSchema";
import { setCookie } from "../utils/generateToken";
import { JWTPayload } from "../utils/types";
// import { generateVerificationToken } from "../utils/generateToken";
// import { sendVerificationToken } from "../utils/mail";

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();

    const validation = loginUserSchema.safeParse(json);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: validation.error.issues[0].message },
        { status: 400 },
      );
    }

    const body = validation.data;
    const user = await prisma.user.findUnique({
      where: {
        email: body.email,
      },
      select: {
        id: true,
        username: true,
        email: true,
        password: true,
        image: true,
        isAdmin: true,
        twoFAEnabled: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password" },
        { status: 401 },
      );
    }

    if (!user.password) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password",
        },
        { status: 401 },
      );
    }

    const isPasswordMatch = await bcrypt.compare(
      body.password,
      user.password as string,
    );
    if (!isPasswordMatch) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password",
        },
        { status: 401 },
      );
    }

    // if (!user.emailVerified) {
    //   const verificationToken = await generateVerificationToken(user.email);
    //   await sendVerificationToken(
    //     verificationToken.email,
    //     verificationToken.token,
    //   );
    //   return NextResponse.json(
    //     { success: true, message: "Check your email to verify your account" },
    //     { status: 403 },
    //   );
    // }

    if (user.twoFAEnabled) {
      return Response.json(
        { requires2FA: true, userId: user.id },
        { status: 200 },
      );
    }

    const { password, ...safeUser } = user;

    const jwtPayload: JWTPayload = {
      id: user.id,
      isAdmin: user.isAdmin,
      username: user.username as string,
    };
    const cookie = setCookie(jwtPayload);

    return NextResponse.json(
      { success: true, message: "Login successful!", data: safeUser },
      {
        status: 200,
        headers: { "Set-Cookie": cookie },
      },
    );
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
