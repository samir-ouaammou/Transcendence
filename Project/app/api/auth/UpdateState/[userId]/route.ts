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