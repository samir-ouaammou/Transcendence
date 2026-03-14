
import { prisma } from "@/lib/prisma";

import PinGrid from "@/components/PinGrid"

export default async function FeedPage() {
  const users = await prisma.pin.findMany(
    {
      select: {
        imageUrl: true,
        id: true
      }
    });
  return <PinGrid pins={users} />;
}
