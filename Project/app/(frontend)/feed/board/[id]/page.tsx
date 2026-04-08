import Link from "next/link";
import PinGrid from "@/components/PinGrid";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/user.service";
import DeleteBoardButton from "./component/DeleteBoardButton";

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
          <div className="flex gap-3">
            <Link
              href={`/feed/create?boardId=${board.id}`}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl text-sm font-medium transition-all"
            >
              ➕ Add Pin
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
