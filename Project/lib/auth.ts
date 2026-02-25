import { prisma } from "@/lib/prisma";

const DEV_USER_ID = "cmlaz4xgv0000ugshfsyzs5fc";
// const DEV_USER_ID = "cmlaz4xql0001ugshdjpauh5a";



export async function getCurrentUser() {
  const user = await prisma.user.findUnique({
    where: { id: DEV_USER_ID },
  });

  if (!user) {
    throw new Error("DEV_USER_ID is invalid or user not found");
  }

  return user;
}

// this is only a fake user, must be replaced latr with real auth

