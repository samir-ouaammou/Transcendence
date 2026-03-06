import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

type AuthTokenPayload = {
  id: string;
  email?: string;
  username?: string | null;
  iat?: number;
  exp?: number;
};

export async function getCurrentUser()
{
  const cookieStore = await cookies();

  const token =
    cookieStore.get("jwtToken")?.value ?? cookieStore.get("tmpToken")?.value;

  if (!token) {
    throw new Error("Not authenticated");
  }

  let payload: AuthTokenPayload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET!) as AuthTokenPayload;
  } catch {
    throw new Error("Invalid or expired token");
  }

  if (!payload.id) {
    throw new Error("Token payload missing user id");
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.id },
  });

  if (!user) {
    throw new Error("User not found");
  }

  return user;
}
