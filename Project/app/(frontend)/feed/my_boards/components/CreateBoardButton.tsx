"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";

export default function CreateBoardButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.push("/feed/create/boards")}
      className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl transition-all active:scale-95"
    >
      <Plus className="w-5 h-5" />
      Create New Board
    </button>
  );
}
