import { NextRequest, NextResponse } from "next/server";
import { validatedPasswordSchema } from "@/app/api/auth/utils/validationSchema";
import { prisma } from "@/lib/prisma";
import { hash } from "bcryptjs";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function POST(req: NextRequest) {
  const { password, confirmPassword } = await req.json();

  const validation = await validatedPasswordSchema.safeParse({
    password,
    confirmPassword,
  });
  if (!validation.success) {
    return NextResponse.json(
      { success: false, message: validation.error.issues[0].message },
      { status: 400 },
    );
  }

  const cookieStore = await cookies();
  const tmpToken = cookieStore.get("tmpToken")?.value;
  if (!tmpToken) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  let payload: any;
  try {
    payload = jwt.verify(tmpToken, process.env.JWT_SECRET!);
    if (!payload?.id) {
      return NextResponse.json(
        { success: false, message: "Invalid token payload" },
        { status: 401 },
      );
    }
  } catch {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  const hashedPassword = await hash(password, 10);
  const updatedUser = await prisma.user.update({
    where: { id: payload.id },
    data: { password: hashedPassword },
  });
  const jwtToken = jwt.sign(
    {
      id: updatedUser.id,
      email: updatedUser.email,
      username: updatedUser.username,
    },
    process.env.JWT_SECRET!,
    { expiresIn: "30d" },
  );
  cookieStore.set("jwtToken", jwtToken, {
    httpOnly: true,
    maxAge: 30 * 24 * 60 * 60,
    path: "/",
  });
  cookieStore.set("User", jwtToken, {
    httpOnly: true,
    maxAge: 30 * 24 * 60 * 60,
    path: "/",
  });
  cookieStore.delete("tmpToken");

  return NextResponse.json(
    { success: true, message: "Register successful!" },
    { status: 201 },
  );
}
