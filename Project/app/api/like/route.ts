import { prisma } from "@/lib/prisma";
import { getUserIdFromCookies } from "@/lib/user.service";
import { NextResponse } from "next/server";
import { pusherServer } from "@/lib/pusher";

export async function POST(req: Request) {
    const { pinId } = await req.json();

    // Get userId from server-side session, not from client
    const userId = await getUserIdFromCookies();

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
    });

    if (checkPinLike == null) {
        await prisma.like.create({
            data: {
                userId: userId,
                pinId: pinId
            }
        });

        const allLike = await prisma.like.count({ where: { pinId: pinId } });

        // Get pin owner to create notification
        const pin = await prisma.pin.findUnique({
            where: { id: pinId },
            select: { userId: true }
        });

        // Create notification for pin owner (only if it's not the same user)
        if (pin && pin.userId !== userId) {
            await prisma.notification.create({
                data: {
                    type: "LIKE",
                    userId: pin.userId,
                    fromUserId: userId,
                    pinId: pinId,
                }
            });
        }

        void pusherServer
            .trigger("pin-interaction", "pin-like&unlike", {
                pinId: pinId,
                newLikeCount: allLike,
                userId: userId,
            })
            .catch((error) => {
                console.error("Pusher trigger failed for like", error);
            });

        return NextResponse.json({ action: "like", newLikeCount: allLike });
    } else {
        await prisma.like.delete({
            where: {
                userId_pinId: {
                    userId: userId,
                    pinId: pinId
                }
            }
        });

        // Delete the like notification if it exists
        await prisma.notification.deleteMany({
            where: {
                type: "LIKE",
                fromUserId: userId,
                pinId: pinId,
            }
        });

        const allLike = await prisma.like.count({ where: { pinId: pinId } });

        void pusherServer
            .trigger("pin-interaction", "pin-like&unlike", {
                pinId: pinId,
                newLikeCount: allLike,
                userId: userId,
            })
            .catch((error) => {
                console.error("Pusher trigger failed for unlike", error);
            });

        return NextResponse.json({ action: "unliked", newLikeCount: allLike });
    }
}
