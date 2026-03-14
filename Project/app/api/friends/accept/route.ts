// export async function POST(req: Request) {
//   const { friendshipId } = await req.json()

//   const friendship = await prisma.friendship.update({
//     where: { id: friendshipId },
//     data: { status: "ACCEPTED" }
//   })

//   return Response.json(friendship)
// }