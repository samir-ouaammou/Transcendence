import { prisma } from "@/lib/prisma";
import { getUserId } from "@/app/utils/auth";
import { NextResponse } from "next/server";
import { pusherServer } from "@/lib/pusher";

export async function POST(req: Request) {
    const { content, userId, pinId } = await req.json();

    if (!userId) {
        return NextResponse.json(
            { error: "You must be logged in to like pins" },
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

