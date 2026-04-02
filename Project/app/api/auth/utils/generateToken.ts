import jwt from "jsonwebtoken";
import { JWTPayload } from "./types";
import { serialize } from "cookie";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

export function generateJWT(jwtPayload: JWTPayload): string {
  const privateKey = process.env.JWT_SECRET as string;
  const token = jwt.sign(jwtPayload, privateKey, {
    expiresIn: "30d",
  });

  return token;
}

export function setCookie(jwtPayload: JWTPayload): string {
  const token = generateJWT(jwtPayload);
  const cookie = serialize("jwtToken", token, {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return cookie;
}

// Returns the JWT token so routes can set multiple cookies using NextResponse.cookies
export function generateToken(jwtPayload: JWTPayload): string {
  return generateJWT(jwtPayload);
}

export async function generateVerificationToken(email: string) {
  await prisma.verificationToken.deleteMany({
    where: { email },
  });

  const token = crypto.randomUUID();
  const newToken = await prisma.verificationToken.create({
    data: {
      email,
      token,
      expires: new Date(Date.now() + 1000 * 60 * 30),
    },
  });

  return newToken;
}

export async function generatePasswordToken(email: string) {
  await prisma.resetPasswordToken.deleteMany({
    where: { email },
  });

  const token = crypto.randomUUID();

  const newToken = await prisma.resetPasswordToken.create({
    data: {
      email,
      token,
      expires: new Date(Date.now() + 1000 * 60 * 30),
    },
  });

  return newToken;
}
