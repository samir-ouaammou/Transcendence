import { prisma } from "@/lib/prisma"
import Image from "next/image"
import Link from "next/link"

export default async function BoardPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {

  const { id } = await params

  const board = await prisma.board.findUnique({
    where: { id },
    include: {
      pins: {
        orderBy: {
          createdAt: "desc",
        },
      },
      user: true,
    },
  })

  if (!board) {
    return <div className="text-center mt-10">Board not found</div>
  }

  return (
    <div className="max-w-7xl mx-auto p-10">

      <h1 className="text-2xl font-semibold mb-2">
        {board.title}
      </h1>

      <p className="text-gray-500 mb-8">
        by {board.user.name}
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {board.pins.map((pin) => (
          <Link key={pin.id} href={`/pins/${pin.id}`}>{/* {must replaced with pindetail} */}
            <div className="rounded-xl overflow-hidden hover:opacity-90 transition">
              <Image
                src={pin.imageUrl}
                alt={pin.title}
                width={400}
                height={400}
                className="object-cover w-full"
              />
            </div>
          </Link>
        ))}
      </div>

    </div>
  )
}