import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import { updateUserInfoSchema } from "@/app/api/auth/utils/validationSchema";
import { z } from "zod";
import bcrypt from "bcryptjs";

type DbUser = NonNullable<Awaited<ReturnType<typeof prisma.user.findUnique>>>;
type SafeUser = Omit<DbUser, "password">;

export async function getUserIdFromCookies(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("User")?.value;
    if (!token) return null;

    const secret = process.env.JWT_SECRET;
    if (!secret) return null;

    const payload = jwt.verify(token, secret) as { id: string };
    return payload.id;
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      (error as { digest?: string }).digest === "DYNAMIC_SERVER_USAGE"
    ) {
      return null;
    }

    return null;
  }
}

export async function getUserById(id: string): Promise<SafeUser | null> {
  try {
    if (!id) return null;

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return null;

    const { password, ...safeUser } = user;
    return safeUser;
  } catch (error) {
    console.error("Error fetching user by id: ", error);
    return null;
  }
}

export async function getCurrentUser(): Promise<SafeUser | null> {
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

export async function updateUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      return {
        success: false,
        message: "User not found",
      };
    }

    if (currentPassword === newPassword) {
      return {
        success: false,
        message: "New password must be different from current password",
      };
    }

    if (!user.password) {
      return {
        success: false,
        message: "User has no password set",
      };
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return {
        success: false,
        message: "Current password is incorrect",
      };
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return {
      success: true,
      message: "Password updated successfully",
    };
  } catch (error) {
    console.error("Update password error:", error);

    return {
      success: false,
      message: "Something went wrong while updating password",
    };
  }
}

export async function getUserProfile(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      bio: true,
      image: true,
      coverImage: true,
      _count: {
        select: {
          followers: true,
          following: true,
        },
      },
    },
  });

  if (!user) return null;

  const pinsCount = await prisma.pin.count({
    where: {
      userId: id,
    },
  });

  return {
    id: user.id,
    name: user.name,
    bio: user.bio,
    image: user.image,
    coverImage: user.coverImage,
    pinsCount,
    followersCount: user._count.followers,
    followingCount: user._count.following,
  };
}
