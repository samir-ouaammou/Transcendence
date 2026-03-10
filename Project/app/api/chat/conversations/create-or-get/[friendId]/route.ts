import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";


export async function POST(req: Request, { params }: { params: { friendId: string } }) {
    
    const { friendId } = await params;
    console.log("FriendId:", friendId);

    const currentUser = await getCurrentUser();

    const conversation = await prisma.conversation.findFirst({
        where: {
        AND: [
            { participants: { some: { userId: currentUser.id } } },
            { participants: { some: { userId: friendId } } }
        ]
        },
        include: { participants: true },
    });

    if (!conversation) {
        const newConversation = await prisma.conversation.create({
        data: {
            participants: {
            create: [
                { userId: currentUser.id },
                { userId: friendId }
            ]
            }
        },
        include: { participants: true },
        });

        return NextResponse.json({ conversationId: newConversation.id });
    }

    return NextResponse.json({ conversationId: conversation.id });
}



// for testing
export async function GET(req: Request, { params }: { params: { friendId: string } }) {
    const { friendId } = await params;
    return new Response(`FriendId: ${friendId}`);
}

// Goal :
    // When a user clicks on a friend:
    // Check if a conversation between the two users already exists.
    //     If yes → return its conversationId.
    //     If no → create a new conversation, add both users as participants, then return the new conversationId.
    //  this way , frontend can always call :
        // GET /api/messages/:conversationId
        // and load the correct messages.