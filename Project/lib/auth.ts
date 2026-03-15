import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/oauth";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);

  if (session?.user?.id) {
    return session.user;
  }

  
  const cookieStore = await cookies();
  const token = cookieStore.get("jwtToken")?.value;
  
  if (!token) return null;
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;


    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    });

    return user;
  } catch (error) {
    return null;
  }
}