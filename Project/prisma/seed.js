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
