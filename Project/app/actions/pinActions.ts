"use server";

import { prisma } from "@/lib/prisma";
import { put } from "@vercel/blob";
import { revalidatePath } from "next/cache";

export async function createPin(formData: FormData) {
    const title = formData.get("title") as string;
    const link = formData.get("link") as string;
    const tags = formData.get("tags") as string;
    const imageUrl = formData.get("image") as File;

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
                description: tags,
            },
        });

        revalidatePath("/");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Failed to create pin" };
    }
}
