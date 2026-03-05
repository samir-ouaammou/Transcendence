import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";


export async function POST(req: Request) {
    const { userId, commentId } = await req.json();

    if (!userId) {
        return NextResponse.json(
            { error: "You must be logged in to like pins" },
            { status: 401 }
        );
    }

    const CheckCommentLike = await prisma.likeComment.findUnique({
        where: {
            userId_commentId: {userId, commentId}
        }
    });
    try {
        if (CheckCommentLike == null)
        {
            await prisma.likeComment.create({
                data: {
                    userId: userId,
                    commentId: commentId
                }
            });
            return NextResponse.json({ action: 'like' });
        }
        else {
            await prisma.likeComment.delete({
                where: { userId_commentId: {userId, commentId} }
            });
            return NextResponse.json({ action: 'unliked' });
        }
    }
    catch (err) {
        console.log("error in like/unlike comment operation: ", err)
    }
}