import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

export async function getUserIdFromCookies(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("jwtToken")?.value;
    if (!token) return null;

    const secret = process.env.JWT_SECRET;
    if (!secret) return null;

    const payload = jwt.verify(token, secret) as { id: string };
    return payload.id;
  } catch (error) {
    console.error("Invalid token: ", error);
    return null;
  }
}

export async function getUserById(id: string): Promise<object | null> {
  try {
    if (!id) return null;

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        about: true,
        website: true,
        image: true,
        isAdmin: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!user) return null;

    return user;
  } catch (error) {
    console.error("Error fetching user by id: ", error);
    return null;
  }
}

export async function getCurrentUser() {
  const id = await getUserIdFromCookies();
  if (!id) return null;

  const user = await getUserById(id);
  return user;
}
