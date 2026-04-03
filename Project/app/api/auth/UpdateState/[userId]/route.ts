import { prisma } from "@/lib/prisma";

export async function PATCH( req: Request, {params}: { params: Promise<{ userId: string }> })
{
    const { userId } = await params;
    const body       = await req.json();
    const value      = body.content;

        
    await prisma.user.update({
        where:{
            id: userId
        },
        data : {isOnline : value}
    })
    return Response.json({ success: true });
}

// POST handler for sendBeacon (used when browser tab closes)
export async function POST( req: Request, {params}: { params: Promise<{ userId: string }> })
{
    const { userId } = await params;
    
    try {
        const text = await req.text();
        const body = JSON.parse(text);
        const value = body.content;

        await prisma.user.update({
            where: {
                id: userId
            },
            data: { isOnline: value }
        });
        return Response.json({ success: true });
    } catch (error) {
        // If parsing fails, default to setting offline
        await prisma.user.update({
            where: {
                id: userId
            },
            data: { isOnline: false }
        });
        return Response.json({ success: true });
    }
}