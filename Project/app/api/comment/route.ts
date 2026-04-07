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
        });

        // Get pin owner to create notification
        const pin = await prisma.pin.findUnique({
            where: { id: pinId },
            select: { userId: true }
        });

        // Create notification for pin owner (only if it's not the same user)
        if (pin && pin.userId !== userId) {
            await prisma.notification.create({
                data: {
                    type: "COMMENT",
                    userId: pin.userId,
                    fromUserId: userId,
                    pinId: pinId,
                }
            });
        }

        const allLike = await prisma.comment.count({ where: { pinId: pinId } });

        void pusherServer
            .trigger("pin-interaction", "pin-Comment", {
                pinId: pinId,
                newLikeCount: allLike,
                comment: createdComment,
                userId: userId,
            })
            .catch((error) => {
                console.error("Pusher trigger failed for comment", error);
            });

        return NextResponse.json({
            status: 200,
            Comment: createdComment,
            allLike: allLike
        });
    } catch (error) {
        console.log("error while creating comment section: ", error);
        return NextResponse.json(
            { error: "Failed to create comment" },
            { status: 500 }
        );
    }
}
