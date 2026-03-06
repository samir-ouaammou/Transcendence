// import { PrismaClient } from "@prisma/client";
// import fs from "fs";
// import { parse } from "csv-parse/sync";
// import path from "path";

// const prisma = new PrismaClient();

// const DEFAULT_AVATAR = "/avatars/default.png";

// async function seedUsers() {
//   const filePath = path.join(process.cwd(), "users.csv");
//   const file = fs.readFileSync(filePath);

//   const records = parse(file, {
//     columns: true,
//     skip_empty_lines: true,
//   });

//   for (const row of records) {
//     await prisma.user.create({
//       data: {
//         name: row.name,
//         avatar: row.avatar?.trim() || DEFAULT_AVATAR,
//       },
//     });
//   }

//   console.log("Users seeded");
// }

// async function seedFriendships() {
//   const users = await prisma.user.findMany();
//   const userByName = new Map(users.map(u => [u.name, u]));

//   const filePath = path.join(process.cwd(), "friends.csv");
//   const file = fs.readFileSync(filePath);

//   const records = parse(file, {
//     columns: true,
//     skip_empty_lines: true,
//   });

//   for (const row of records) {
//     const user1 = userByName.get(row.user1);
//     const user2 = userByName.get(row.user2);

//     if (!user1 || !user2) {
//       console.warn("Skipping friendship:", row);
//       continue;
//     }

//     const [userAId, userBId] =
//       user1.id < user2.id
//         ? [user1.id, user2.id]
//         : [user2.id, user1.id];

//     await prisma.friendship.create({
//       data: {
//         userAId,
//         userBId,
//         status: row.status,
//       },
//     });
//   }

//   console.log("Friendships seeded");
// }


// async function clearDatabase() {
//   await prisma.message.deleteMany();
//   await prisma.conversationParticipant.deleteMany();
//   await prisma.conversation.deleteMany();
//   await prisma.friendship.deleteMany();
//   await prisma.user.deleteMany();

//   console.log("Database cleared");
// }


// async function main() {
//   await seedUsers();
//   await seedFriendships();
// }


// main()
//   .catch(console.error)
//   .finally(() => prisma.$disconnect());

// // for test only



// import { PrismaClient } from "@prisma/client";
// import fs from "fs";
// import { parse } from "csv-parse/sync";
// import path from "path";
// import { PrismaClient } from "@prisma/client";


// const prisma = new PrismaClient();

// const DEFAULT_AVATAR = "/avatars/default.png";

// async function seedUsers() {
//   const filePath = path.join(process.cwd(), "users.csv");
//   const file = fs.readFileSync(filePath);

//   const records = parse(file, {
//     columns: true,
//     skip_empty_lines: true,
//   });

//   for (const row of records) {
//     await prisma.user.create({
//       data: {
//         name: row.name,
//         avatar: row.avatar?.trim() || DEFAULT_AVATAR,
//       },
//     });
//   }

//   console.log("Users seeded");
// }

// async function seedFriendships() {
//   const users = await prisma.user.findMany();
//   const userByName = new Map(users.map(u => [u.name, u]));

//   const filePath = path.join(process.cwd(), "friends.csv");
//   const file = fs.readFileSync(filePath);

//   const records = parse(file, {
//     columns: true,
//     skip_empty_lines: true,
//   });

//   for (const row of records) {
//     const user1 = userByName.get(row.user1);
//     const user2 = userByName.get(row.user2);

//     if (!user1 || !user2) {
//       console.warn("Skipping friendship:", row);
//       continue;
//     }

//     const [userAId, userBId] =
//       user1.id < user2.id
//         ? [user1.id, user2.id]
//         : [user2.id, user1.id];

//     await prisma.friendship.create({
//       data: {
//         userAId,
//         userBId,
//         status: row.status,
//       },
//     });
//   }

//   console.log("Friendships seeded");
// }

// async function seedMessages() {
//   const users = await prisma.user.findMany();

//   if (users.length < 2) return;

//   const conversation = await prisma.conversation.create({
//     data: {
//       participants: {
//         create: [
//           { userId: users[0].id },
//           { userId: users[1].id },
//         ],
//       },
//     },
//   });

//   await prisma.message.createMany({
//     data: [
//       {
//         conversationId: conversation.id,
//         senderId: users[0].id,
//         content: "Hey",
//       },
//       {
//         conversationId: conversation.id,
//         senderId: users[1].id,
//         content: "Hello!",
//       },
//       {
//         conversationId: conversation.id,
//         senderId: users[0].id,
//         content: "We're testing the chat UI",
//       },
//       {
//         conversationId: conversation.id,
//         senderId: users[0].id,
//         content: "Double message test ",
//       },
//       {
//         conversationId: conversation.id,
//         senderId: users[0].id,
//         content: "okey got it",
//       },
//     ],
//   });

//   console.log("Messages seeded");
// }


// async function clearDatabase() {
//   await prisma.message.deleteMany();
//   await prisma.conversationParticipant.deleteMany();
//   await prisma.conversation.deleteMany();
//   await prisma.friendship.deleteMany();
//   await prisma.user.deleteMany();

//   console.log("Database cleared");
// }


// async function main() {
//   await seedUsers();
//   await seedFriendships();
//   await seedMessages();
// }


// main()
//   .catch(console.error)
//   .finally(() => prisma.$disconnect());
