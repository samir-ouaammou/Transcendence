"use server";

import { prisma } from "@/lib/prisma";
import { put } from "@vercel/blob";
import { revalidatePath } from "next/cache";

export async function createPin(formData: FormData) {
    const title = formData.get("title") as string;
    const link = formData.get("link") as string;
    const tags = formData.getAll("tags") as string[];
    const imageUrl = formData.get("image") as File;
    const userId = formData.get("userId") as string;
    const description = formData.get("description") as string;

    try {
        // console.log("imageUrl:", imageUrl);
        // console.log("typeof imageUrl:", typeof imageUrl);
        // console.log("imageUrl instanceof File:", imageUrl instanceof File);
        // if (!imageUrl || typeof imageUrl !== "object" || !("name" in imageUrl)) {
        //     throw new Error("No valid file uploaded. imageUrl is not a File object.");
        // }
        // console.log("name url is: ", imageUrl.name);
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
                tags
            },
        });

        revalidatePath("/feed");
        return { success: true };
    } catch (error: any) {
        // 1. Log the full error to your terminal for debugging
        console.error("Detailed Pin Creation Error:", error);

        // 2. Return the specific message to the frontend
        return {
            success: false,
            error: error.message || "An unexpected error occurred"
        };
    }
    // } catch (error) {
    //     return { success: false, error: "Failed to create pin" };
    // }
}
