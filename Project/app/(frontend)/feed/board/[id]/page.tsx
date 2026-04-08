import Link from "next/link";
import PinGrid from "@/components/PinGrid";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/user.service";
import DeleteBoardButton from "./component/DeleteBoardButton";
import { Plus } from "lucide-react";

export default async function BoardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!id) {
    return <div className="text-center mt-10">Invalid board ID</div>;
  }

  const board = await prisma.board.findUnique({
    where: { id },
    include: {
      user: true,
      _count: {
        select: {
          pins: true,
        },
      },
    },
  });

  if (!board) {
    return <div className="text-center mt-10">Board not found</div>;
  }

  const currentUser = await getCurrentUser();
  const isOwner = currentUser?.id === board.userId;

  return (
    <div className="max-w-7xl mx-auto p-10">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-semibold">{board.title}</h1>
          <p className="text-gray-500 mt-1">
            by {board.user?.username || board.user?.name || "Unknown"}
          </p>
        </div>

        {isOwner && (
          <div className="flex items-center gap-4">
            <Link
              href={`/feed/create?boardId=${board.id}`}
              className="flex items-center px-3 py-2.5 bg-red-500 hover:bg-red-600 active:bg-red-500 text-white rounded-xl text-sm font-medium transition-all"
            >
              <Plus className="w-5 h-5 mr-2" /> Add Pin
            </Link>
            <DeleteBoardButton boardId={board.id} />
          </div>
        )}
      </div>

      <PinGrid userId={currentUser?.id} boardId={board.id} />

      {board._count.pins === 0 && (
        <p className="text-center text-gray-500 mt-12">
          This board has no pins yet.
        </p>
      )}
    </div>
  );
}
