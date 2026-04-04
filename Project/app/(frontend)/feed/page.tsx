import PinGrid from "@/components/PinGrid"
import { getUserIdFromCookies } from "@/lib/user.service";

// Ensure this page is not cached
export const dynamic = 'force-dynamic';

export default async function FeedPage() {
  const userId = await getUserIdFromCookies();
  
  return <PinGrid userId={userId || undefined} />;
}