"use server";

import { prisma } from "@/lib/prisma";
import { put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { getUserIdFromCookies } from "@/lib/user.service";

export async function createPin(formData: FormData) {
  const title = formData.get("title") as string;
  const linkValue = formData.get("link");
  const link =
    typeof linkValue === "string" ? linkValue.trim() || undefined : undefined;
  const tags = formData.getAll("tags") as string[];
  const imageUrl = formData.get("image") as File;
  const description = formData.get("description") as string;
  const boardId = formData.get("boardId") as string | null;

  const userId = await getUserIdFromCookies();

  if (!userId) {
    return { success: false, error: "User not authenticated" };
  }

  const MAX_FILE_SIZE = 5 * 1024 * 1024;
  const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

  if (imageUrl.size > MAX_FILE_SIZE) {
    return {
      success: false,
      error: `File too large. Maximum 5MB allowed.`,
    };
  }

  if (!ALLOWED_TYPES.includes(imageUrl.type)) {
    return {
      success: false,
      error: `Invalid file type. Allowed: JPG, PNG, WebP.`,
    };
  }

  try {
    const blob = await put(imageUrl.name, imageUrl, {
      access: "public",
      token: process.env.BLOB_READ_WRITE_TOKEN,
      addRandomSuffix: true,
    });

    await prisma.pin.create({
      data: {
        title,
        imageUrl: blob.url,
        description,
        userId: userId,
        tags,

        ...(link ? { link } : {}),

        ...(boardId && boardId !== "" ? { boardId } : {}),
      },
    });

    revalidatePath("/feed");
    if (boardId) {
      revalidatePath(`/feed/board/${boardId}`);
    }
    return { success: true };
  } catch (error: any) {
    console.error("Detailed Pin Creation Error:", error);

    return {
      success: false,
      error: error.message || "An unexpected error occurred",
    };
  }
}
