import { prisma } from "@/lib/prisma";

export default async function FeedPage() {
  const users = await prisma.pin.findMany(
  {
    select: {
      imageUrl: true
    }
  });
  users.forEach((item) => {
    console.log(item.imageUrl, " \n");
  })
  return (
    <div>
    </div>
  );
}