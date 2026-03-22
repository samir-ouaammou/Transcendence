import PinGrid from "@/components/PinGrid"
import { prisma } from "@/lib/prisma";
import { cookies } from 'next/headers';

export default async function FeedPage() {
  const cookieStore = await cookies();
  const userId = cookieStore.get('userId')?.value;

  
  return <PinGrid userId={userId} />;
}
