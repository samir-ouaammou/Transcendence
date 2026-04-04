import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies } from "@/lib/user.service";
import { NextResponse } from "next/server";
import { pusherServer } from "@/lib/pusher";

export async function POST(req: Request) {
    const { content, pinId } = await req.json();

    // Get userId from server-side session, not from client
    const userId = await getUserIdFromCookies();

    if (!userId) {
        return NextResponse.json(
            { error: "You must be logged in to comment" },
            { status: 401 }
        );
    }

    try {
        const createdComment = await prisma.comment.create({
            data: {
                content: content,
                userId: userId,
                pinId: pinId
            },
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                        image: true
                    }
                }
            }
        })

        const allLike = await prisma.comment.count({ where: { pinId: pinId } });
        pusherServer.trigger(`pin-interaction`, 'pin-Comment', {
            "pinId": pinId,
            "newLikeCount": allLike,
            "comment": createdComment,
            "userId": userId
        })

        return NextResponse.json({
            status: 200,
            Comment: createdComment,
            allLike: allLike
        })
    }
    catch (error) {
        console.log("error while creating comment section: ", error)
    }
}

