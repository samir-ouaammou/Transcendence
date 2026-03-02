import { prisma } from "@/lib/prisma";
import { getUserId } from "@/app/utils/auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    const { content, userId, pinId } = await req.json();

    if (!userId) {
        return NextResponse.json(
            { error: "You must be logged in to like pins" }, 
            { status: 401 }
        );
    }

        // await prisma.like.create({
        //     data: {
        //         userId: userId,
        //         pinId: pinId
        //     }
        // });
        // return NextResponse.json({ action: 'like' });

    try
    {
        await prisma.comment.create({
            data: {
                content: content,
                userId: userId,
                pinId: pinId
            }
        })
        return NextResponse.json({ status: 200 })
    }
    catch (error) {
        console.log("error while creating comment section: ", error)
    }
}

