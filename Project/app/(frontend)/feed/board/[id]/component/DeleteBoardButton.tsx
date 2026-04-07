"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

interface DeleteBoardButtonProps {
  boardId: string;
}

export default function DeleteBoardButton({ boardId }: DeleteBoardButtonProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleDelete = () => {
    startTransition(async () => {
      const formData = new FormData();
      formData.append("boardId", boardId);

      const res = await fetch(`/api/boards/${boardId}/delete_board`, {
        method: "DELETE",
      });

      if (res.ok) {
        router.push("/feed/my_boards");
      } else {
        alert("Failed to delete board");
      }
    });
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      className="px-5 py-2.5 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white rounded-xl text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isPending ? "Deleting..." : "🗑️ Delete Board"}
    </button>
  );
}
