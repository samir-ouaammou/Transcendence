import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { registerUserSchema } from "../utils/validationSchema";
import { defaultAvatar } from "../utils/defaultAvatar";
import { setCookie } from "../utils/generateToken";
import { JWTPayload } from "../utils/types";
// import { generateVerificationToken } from "../utils/generateToken";
// import { sendVerificationToken } from "../utils/mail";

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const validation = await registerUserSchema.safeParse(json);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: validation.error.issues[0].message },
        { status: 400 },
      );
    }

    const body = validation.data;
    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (user) {
      return NextResponse.json(
        { success: false, message: "This user is already registered" },
        { status: 400 },
      );
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(body.password, salt);

    const newUser = await prisma.user.create({
      data: {
        username:
          body.username.charAt(0).toUpperCase() +
          body.username.slice(1).toLowerCase(),
        email: body.email,
        password: hashedPassword,
        image: defaultAvatar(body.username),
      },
      select: {
        id: true,
        isAdmin: true,
        username: true,
        email: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
        image: true,
      },
    });

    // if (!newUser.emailVerified) {
    //   const verificationToken = await generateVerificationToken(newUser.email);
    //   await sendVerificationToken(
    //     verificationToken.email,
    //     verificationToken.token,
    //   );
    //   return NextResponse.json(
    //     { success: true, message: "Check your email to verify your account" },
    //     { status: 403 },
    //   );
    // }

    const jwtPayload: JWTPayload = {
      id: newUser.id,
      isAdmin: newUser.isAdmin,
      username: newUser.username as string,
    };
    const cookie = setCookie(jwtPayload);

    return NextResponse.json(
      {
        success: true,
        message: "Register successful!",
        data: newUser,
      },
      {
        status: 201,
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
