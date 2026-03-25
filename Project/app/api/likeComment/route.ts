import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { pusherServer } from "@/lib/pusher";

export async function POST(req: Request) {
    const { userId, commentId, pinId } = await req.json();

    if (!userId) {
        return NextResponse.json(
            { error: "You must be logged in to like pins" },
            { status: 401 }
        );
    }

    try {
        const CheckCommentLike = await prisma.likeComment.findUnique({
            where: {
                userId_commentId: {userId, commentId},
            }
        });
        if (CheckCommentLike == null)
        {
            await prisma.likeComment.create({
                data: {
                    userId: userId,
                    commentId: commentId
                }
            });
            const updateComment = await prisma.comment.findUnique({
                where: {id: commentId},
                select: {
                    likeComments: { 
                        where: { userId: userId },
                        select: { userId: true }
                    },
                    _count: { 
                        select: { likeComments: true }
                    }
                }
            })
            const currUser = updateComment?.likeComments.some(like => like.userId === userId);
            pusherServer.trigger(`pin-interaction`, 'pin-like&unlikeComment', {
                "pinId": pinId,
                "userId": userId,
                "commentId": commentId,
                "comment": updateComment,
                "currUser": currUser
            })
            return NextResponse.json({ action: 'like' });
        }
        else {
            await prisma.likeComment.delete({
                where: { userId_commentId: {userId, commentId} }
            });

             const updateComment = await prisma.comment.findUnique({
                where: {id: commentId},
                select: {
                    likeComments: { 
                        where: { userId: userId },
                        select: { userId: true }
                    },
                    _count: { 
                        select: { likeComments: true }
                    }
                }
            })
            const currUser = updateComment?.likeComments.some(like => like.userId === userId);
            pusherServer.trigger(`pin-interaction`, 'pin-like&unlikeComment', {
                "pinId": pinId,
                "userId": userId,
                "commentId": commentId,
                "comment": updateComment,
                "currUser": currUser
            })
            return NextResponse.json({ action: 'unliked' });
        }
    }
    catch (err) {
        console.error("error in like/unlike comment operation: ", err)
    }
}