import Image from "next/image";
import Link from "next/link";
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
      pins: {
        orderBy: { createdAt: "desc" },
      },
      user: true,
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

        {/* {isOwner && (
          <DeleteBoardButton 
            boardId={board.id} 
            boardTitle={board.title} 
          />
        )} */}
        {isOwner && (
          <div className="flex gap-3">
            {/* Add Pin Button */}
            <Link
              href={`/feed/create?boardId=${board.id}`}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 
                        text-white rounded-xl text-sm font-medium transition-all"
            >
              ➕ Add Pin
            </Link>

            {/* Delete Button */}
            <DeleteBoardButton boardId={board.id} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {board.pins.map((pin) => (
          <Link key={pin.id} href={`/feed/pin/${pin.id}`}>
            <div className="rounded-2xl overflow-hidden hover:opacity-90 transition-all duration-200 group">
              <Image
                src={pin.imageUrl}
                alt={pin.title || "Pin"}
                width={400}
                height={400}
                className="object-cover w-full aspect-square group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          </Link>
        ))}
      </div>

      {board.pins.length === 0 && (
        <p className="text-center text-gray-500 mt-12">
          This board has no pins yet.
        </p>
      )}
    </div>
  );
}
