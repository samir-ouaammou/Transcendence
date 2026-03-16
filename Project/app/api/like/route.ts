import { prisma } from "@/lib/prisma";
import { getUserId } from "@/app/utils/auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    const { pinId, userId } = await req.json();

    if (!userId) {
        return NextResponse.json(
            { error: "You must be logged in to like pins" }, 
            { status: 401 }
        );
    }

    const checkPinLike = await prisma.like.findUnique({
        where: {
            userId_pinId: { userId, pinId }
        }
    })
    if (checkPinLike == null)
    {
        await prisma.like.create({
            data: {
                userId: userId,
                pinId: pinId
            }
        });
        return NextResponse.json({ action: 'like' });
    }
    else
    {
        await prisma.like.delete({
            where: {
                userId_pinId: {
                    userId: userId,
                    pinId: pinId
                }
            }
        });
        return NextResponse.json({ action: 'unliked' })
    }
}

