import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/user.service";
import { notFound } from "next/navigation";

export default async function PinDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!id) {
    return notFound();
  }

  const pin = await prisma.pin.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          name: true,
          image: true,
        },
      },
      board: {
        select: {
          id: true,
          title: true,
        },
      },
      _count: {
        select: {
          likes: true,
          comments: true,
        },
      },
    },
  });

  if (!pin) {
    return notFound();
  }

  const currentUser = await getCurrentUser();
  const isOwner = currentUser?.id === pin.userId;

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-10">
      <div className="flex flex-col md:flex-row gap-8 bg-white rounded-3xl shadow-lg overflow-hidden">
        {}
        <div className="md:w-1/2 bg-black flex items-center justify-center">
          <Image
            src={pin.imageUrl}
            alt={pin.title || "Pin image"}
            width={600}
            height={600}
            className="object-contain w-full h-auto max-h-[70vh]"
          />
        </div>

        {}
        <div className="md:w-1/2 p-6 flex flex-col">
          {}
          <Link
            href={`/feed/profile/${pin.user?.id}`}
            className="flex items-center gap-3 mb-6 hover:opacity-80 transition-opacity"
          >
            <div className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-gray-100">
              {pin.user?.image ? (
                <Image
                  src={pin.user.image}
                  alt={pin.user.username || "User"}
                  width={48}
                  height={48}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-300 flex items-center justify-center text-gray-600">
                  {(pin.user?.username ||
                    pin.user?.name ||
                    "U")[0].toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-gray-900 hover:underline">
                {pin.user?.username || pin.user?.name || "Unknown"}
              </span>
              <p className="text-sm text-gray-500">View profile</p>
            </div>
          </Link>

          {}
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
            {pin.title || "Untitled Pin"}
          </h1>

          {}
          {pin.description && (
            <p className="text-gray-600 mb-4 leading-relaxed">
              {pin.description}
            </p>
          )}

          {}
          {pin.tags && pin.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {pin.tags.map((tag: string) => (
                <span
                  key={tag}
                  className="px-3 py-1.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {}
          <div className="flex gap-4 mb-6 text-gray-600">
            <span className="flex items-center gap-1">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              {pin._count?.likes || 0} likes
            </span>
            <span className="flex items-center gap-1">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              {pin._count?.comments || 0} comments
            </span>
          </div>

          {}
          {pin.board && (
            <div className="mb-6">
              <span className="text-sm text-gray-500">Saved in: </span>
              <Link
                href={`/feed/board/${pin.board.id}`}
                className="text-red-500 hover:underline font-medium"
              >
                {pin.board.title}
              </Link>
            </div>
          )}

          {}
          {pin.link && (
            <a
              href={pin.link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-red-500 hover:underline mb-6 break-all"
            >
              {pin.link}
            </a>
          )}

          {}
          <div className="mt-auto pt-6">
            <Link
              href="/feed"
              className="inline-block px-6 py-2.5 bg-gray-100 hover:bg-[#ffe5e5] 
                        text-gray-800 rounded-full font-medium transition-colors"
            >
              Back to Feed
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
