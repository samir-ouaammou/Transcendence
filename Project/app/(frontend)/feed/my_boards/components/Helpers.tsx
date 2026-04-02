import Image from "next/image";
import Link from "next/link";

export default function BoardCard({ board }: any) {
  return (
    <Link
      href={`/feed/board/${board.id}`}
      className="group block break-inside-avoid"
    >
      <div className="bg-red rounded-2xl overflow-hidden shadow hover:shadow-xl transition">
        <div className="grid grid-cols-2 gap-1.5 p-2 bg-gray-50 aspect-[6/5]">
          {board.pins.slice(0, 4).map((pin: any) => (
            <div
              key={pin.id}
              className="relative aspect-square rounded-lg overflow-hidden"
            >
              <Image
                src={pin.imageUrl}
                alt=""
                fill
                className="object-cover"
              />
            </div>
          ))}
        </div>

        <div className="p-4">
          <h3 className="font-semibold text-lg">{board.title}</h3>
          <p className="text-sm text-gray-500">
            {board._count.pins} Pins
          </p>
        </div>
      </div>
    </Link>
  );
}

export function BoardsLoading() {
  return (
    <div className="flex justify-center py-20">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500"></div>
    </div>
  );
}

export function BoardsEmpty() {
  return (
    <div className="text-center py-20">
      <h2 className="text-xl font-semibold">No boards yet</h2>
      <p className="text-gray-500">Create your first board</p>
    </div>
  );
}

export function BoardsError({ message }: { message: string }) {
  return (
    <div className="text-center py-20 text-red-500">
      {message}
    </div>
  );
}

