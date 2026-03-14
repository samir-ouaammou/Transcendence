// import { prisma } from "@/lib/prisma"
// import { getCurrentUser } from "@/lib/auth"

// export async function POST(req: Request) {

//   console.log("Follow API called")

//   const user = await getCurrentUser()

//   console.log("Current user:", user)

  
//   if (!user) {
//     return new Response("Unauthorized", { status: 401 })
//   }

//   const { userId } = await req.json()
//   if (user.id === userId) {
//     return new Response("Cannot follow yourself", { status: 400 })
//   }

//   const follow = await prisma.follow.upsert({
//     where: {
//       followerId_followingId: {
//         followerId: user.id,
//         followingId: userId
//       }
//     },
//     update: {},
//     create: {
//       followerId: user.id,
//       followingId: userId
//     }
//   })

//   return Response.json(follow)
// }