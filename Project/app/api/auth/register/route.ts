import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { registerUserSchema } from "../utils/validationSchema";
import { defaultAvatar } from "../utils/defaultAvatar";
import { generateToken } from "../utils/generateToken";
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
    const token = generateToken(jwtPayload);

    const response = NextResponse.json(
      {
        success: true,
        message: "Register successful!",
        data: newUser,
      },
      { status: 201 },
    );

    // Set both cookies - jwtToken and User (User is read by getCurrentUser)
    const cookieOptions = {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    };
    
    response.cookies.set("jwtToken", token, cookieOptions);
    response.cookies.set("User", token, cookieOptions);

    return response;
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
