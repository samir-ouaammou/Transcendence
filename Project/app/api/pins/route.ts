import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const pageParam = searchParams.get('page');
    const page = pageParam ? parseInt(pageParam, 10) : 1;
    const take = 10;
    const skip = (page - 1) * take;
    try {
        const pins = await prisma.pin.findMany(
        {
            take: take,
            skip: skip,
            orderBy: {
                createdAt: 'desc'
            },
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                        image: true
                    }
                },
                _count: {
                    select: {
                        likes: true,
                        comments: true
                    }
                },
                likes: userId ? {
                    where: {
                        userId: userId
                    }
                } : false,
                comments: {
                    include: {
                        user: {
                            select: {
                                username: true,
                                image: true,
                            }
                        },
                        _count: {
                            select: { likeComments: true }
                        },
                        likeComments: {
                            select: { userId: true }
                        }
                    },
                    orderBy: {
                        createdAt: 'desc'
                    }
                }
            }
        });
        return NextResponse.json(pins);
    }
    catch (error) {
        return NextResponse.json({ error: 'Failed to fetch pins' }, { status: 500 });
    }
}   