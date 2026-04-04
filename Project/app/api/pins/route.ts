import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const pageParam = searchParams.get('page');
    const query = searchParams.get('query')?.toLowerCase().trim() || "";
    const sort = searchParams.get('sort') || "";
    const tag = searchParams.get('tag')?.toLowerCase().trim() || "";

    const page = pageParam ? parseInt(pageParam, 10) : 1;
    const take = 10;
    const skip = (page - 1) * take;

    // Build the where clause
    const where: Prisma.PinWhereInput = {};

    if (query) {
        where.OR = [
            { title: { contains: query, mode: 'insensitive' } },
            { tags: { has: query } },
        ];
    }

    if (tag) {
        where.tags = { has: tag };
    }

    // Build orderBy
    let orderBy: Prisma.PinOrderByWithRelationInput;
    if (sort === 'old') {
        orderBy = { createdAt: 'asc' };
    } else if (sort === 'liked') {
        orderBy = { likes: { _count: 'desc' } };
    } else {
        // 'new' or default
        orderBy = { createdAt: 'desc' };
    }

    try {
        const pins = await prisma.pin.findMany({
            take,
            skip,
            where,
            orderBy,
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
                    where: { userId },
                    select: { userId: true }
                } : false,
                comments: {
                    include: {
                        user: {
                            select: {
                                id: true,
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