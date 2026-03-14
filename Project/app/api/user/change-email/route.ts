import { NextRequest, NextResponse } from "next/server";
import { loginUserSchema } from "../../auth/utils/validationSchema";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies, updateUserEmail } from "@/lib/user.service";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = loginUserSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({
        success: false,
        message: validation.error.issues[0].message,
      });
    }

    const userId = await getUserIdFromCookies();
    if (!userId) {
      return NextResponse.json({
        success: false,
        message: "You must be logged in to perform this action",
      });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      return NextResponse.json({
        success: false,
        message: "You must be logged in to perform this action",
      });
    }

    const isMatch = await bcrypt.compare(
      body.password,
      user.password as string,
    );

    if (!isMatch) {
      return NextResponse.json({
        success: false,
        message: "The password you entered is incorrect",
      });
    }

    const result = await updateUserEmail(userId, body.email);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: "Something went wrong while updating the email",
    });
  }
}
