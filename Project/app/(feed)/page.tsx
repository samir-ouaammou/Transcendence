
import { prisma } from "@/lib/prisma";
import PinGrid from "@/components/PinGrid"
import { cookies } from 'next/headers';

export default async function FeedPage() {
  const cookieStore = await cookies();
  const userId = cookieStore.get('userId')?.value;
  const users = await prisma.pin.findMany(
  {
    include: {
      user: {      
        select: {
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
      likes: userId? {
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
            select: {
              user: {
                select: {
                  id: true,
                }
              }
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      }
    }
  });
  return <PinGrid pins={users} />;
}