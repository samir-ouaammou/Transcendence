import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import { updateUserInfoSchema } from "@/app/api/auth/utils/validationSchema";
import { z } from "zod";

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

export type UpdateData = z.infer<typeof updateUserInfoSchema>;

export async function updateUserInfo(userId: string, data: UpdateData) {
  try {
    if (!userId) {
      return { success: false, message: "You must be logged in." };
    }

    const validation = updateUserInfoSchema.safeParse(data);
    if (!validation.success) {
      return { success: false, message: validation.error.issues[0].message };
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...validation.data,
      },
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

    return {
      success: true,
      message: "Profile updated successfully.",
      data: updatedUser,
    };
  } catch (error) {
    console.error("Update user error: ", error);
    return {
      success: false,
      message: "Something went wrong. Please try again.",
    };
  }
}

export async function updateUserEmail(userId: string, newEmail: string) {
  try {
    const existingUser = await prisma.user.findUnique({
      where: { email: newEmail },
    });

    if (existingUser) {
      return {
        success: false,
        message: "Email already in use",
      };
    }

    await prisma.user.update({
      where: { id: userId },
      data: { email: newEmail },
    });

    return {
      success: true,
      message: "Email updated successfully",
    };
  } catch (error) {
    console.error("Update email error:", error);

    return {
      success: false,
      message: "Something went wrong while updating email",
    };
  }
}
