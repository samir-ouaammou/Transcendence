"use server";

import { prisma } from "@/lib/prisma";
import { put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { getUserIdFromCookies } from "@/lib/user.service";

export async function updateProfileImage(formData: FormData) {
    const imageFile = formData.get("image") as File;

    const userId = await getUserIdFromCookies();

    if (!userId) {
        return { success: false, error: "User not authenticated" };
    }

    if (!imageFile || imageFile.size === 0) {
        return { success: false, error: "No image file provided" };
    }

    try {
        // Upload to Vercel Blob
        const blob = await put(`profile-${userId}-${Date.now()}`, imageFile, {
            access: "public",
            token: process.env.BLOB_READ_WRITE_TOKEN,
            addRandomSuffix: true
        });

        // Update user's image in database
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { image: blob.url },
            select: {
                id: true,
                username: true,
                email: true,
                about: true,
                website: true,
                image: true,
            },
        });

        revalidatePath("/feed/profile/me");
        revalidatePath("/feed/settings/account/edit");
        
        return { success: true, data: updatedUser };
    } catch (error: any) {
        console.error("Profile image upload error:", error);
        return {
            success: false,
            error: error.message || "Failed to upload image"
        };
    }
}
