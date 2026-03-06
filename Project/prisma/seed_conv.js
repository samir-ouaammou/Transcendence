import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const alice = await prisma.user.findFirst({
    where: { username: "Alice" },
  });

  const bob = await prisma.user.findFirst({
    where: { username: "Bob" },
  });

  if (!alice || !bob) {
    throw new Error("not found in User table");
  }

  const conversation = await prisma.conversation.create({
    data: {
      participants: {
        create: [
          { userId: alice.id },
          { userId: bob.id },
        ],
      },
    },
  });

  const message = await prisma.message.create({
    data: {
      conversationId: conversation.id,
      senderId: alice.id,
      content: "Hey Bob",
    },
  });

  await prisma.conversation.update({
    where: { id: conversation.id },
    data: {
      lastMessageText: message.content,
      lastMessageAt: message.createdAt,
      lastMessageSenderId: message.senderId,
    },
  });

  console.log("seeded conversation");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

// this is a test only for chatlist