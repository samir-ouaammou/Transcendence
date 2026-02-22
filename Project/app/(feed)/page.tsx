import { prisma } from "@/lib/prisma";

export default async function FeedPage() {
  const users = await prisma.pin.findMany(
  {
    select: {
      imageUrl: true,
      id: true
    }
  });
  users.forEach((item) => {
    console.log(item.imageUrl, " \n");
  })
  return (
    <div className="">
      {users.map((value) => (
        // <h1>value is {value.imageUrl}</h1>
        <img key={value.id} src={value.imageUrl} loading="lazy" />
      ))}
    </div>
  );
}