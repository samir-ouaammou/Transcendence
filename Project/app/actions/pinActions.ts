"use server";

import { prisma } from "@/lib/prisma";
import { put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { getUserIdFromCookies } from "@/lib/user.service";

export async function createPin(formData: FormData) {
    const title = formData.get("title") as string;
    const link = formData.get("link") as string;
    const tags = formData.getAll("tags") as string[];
    const imageUrl = formData.get("image") as File;
    const description = formData.get("description") as string;
    const boardId = formData.get("boardId") as string | null;

    // Get userId from cookies instead of relying on client-side localStorage
    const userId = await getUserIdFromCookies();

    if (!userId) {
        return { success: false, error: "User not authenticated" };
    }

    try {
        const blob = await put(imageUrl.name, imageUrl, {
            access: "public",
            token: process.env.BLOB_READ_WRITE_TOKEN,
            addRandomSuffix: true
        });

        await prisma.pin.create({
            data: {
                title,
                link,
                imageUrl: blob.url,
                description,
                userId: userId,
                tags,
                // Only set boardId if one was selected (not empty string)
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
            error: error.message || "An unexpected error occurred"
        };
    }
}
