// app/actions/boardActions.ts
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getUserIdFromCookies } from "@/lib/user.service";

export async function createBoard(formData: FormData) {
  const title = (formData.get("title") as string)?.trim();
  
  // Get userId from cookies instead of relying on client-side localStorage
  const userId = await getUserIdFromCookies();

  if (!title || title.length < 3) {
    return { 
      success: false, 
      error: "Board title must be at least 3 characters long" 
    };
  }

  if (!userId) {
    return { success: false, error: "User not authenticated" };
  }

  try {
    const existingBoard = await prisma.board.findFirst({
      where: {
        userId: userId,
        title: {
          equals: title,
          mode: "insensitive",
        },
      },
    });

    if (existingBoard) {
      return {
        success: false,
        error: "You already have a board with this exact name. Please choose a different title.",
      };
    }

    const newBoard = await prisma.board.create({
      data: {
        title,
        userId,
      },
    });
    revalidatePath("/feed/my_boards");

    return {
      success: true,
      boardId: newBoard.id,
      message: "Board created successfully!",
    };

  } catch (error) {
    console.error("Create board error:", error);
    return {
      success: false,
      error: "Something went wrong while creating the board.",
    };
  }
}