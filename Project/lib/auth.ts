import prisma from "@/lib/prisma";

const DEV_USER_ID = "cml0ce7rc0000ugg6lamwwmvc";
// const DEV_USER_ID = "cml0ce81f0001ugg6bvyxli6j";



export async function getCurrentUser() {
  const user = await prisma.user.findUnique({
    where: { id: DEV_USER_ID },
  });

  if (!user) {
    throw new Error("DEV_USER_ID is invalid or user not found");
  }

  return user;
}


//  const user = await getCurrentUser();

