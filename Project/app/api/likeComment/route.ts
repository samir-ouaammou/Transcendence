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
            return NextResponse.json({ action: 'like' });
        }
        else {
            await prisma.likeComment.delete({
                where: { userId_commentId: {userId, commentId} }
            });
            return NextResponse.json({ action: 'unliked' });
        }
    }
    catch (err: any) {
        console.error("error in like/unlike comment operation:", err?.message || err);
        return NextResponse.json(
            { error: err?.message || "Internal server error" },
            { status: 500 }
        );
    }
    // catch (err) {
    //     console.error("error in like/unlike comment operation: ", err)
    // }
}