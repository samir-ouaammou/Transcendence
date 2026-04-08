"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { MdOutlineDeleteOutline } from "react-icons/md";

interface DeleteBoardButtonProps {
  boardId: string;
}

export default function DeleteBoardButton({ boardId }: DeleteBoardButtonProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleDelete = () => {
    startTransition(async () => {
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
      className="flex items-center px-5 py-2.5 bg-red-500 hover:bg-red-600 active:bg-red-600 text-white rounded-xl text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <MdOutlineDeleteOutline className="w-5 h-5 mr-2" />
      {isPending ? "Deleting..." : "Delete Board"}
    </button>
  );
}
