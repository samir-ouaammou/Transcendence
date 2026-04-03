import PinGrid from "@/components/PinGrid"
import { getUserIdFromCookies } from "@/lib/user.service";

export default async function FeedPage() {
  const userId = await getUserIdFromCookies();
  
  return <PinGrid userId={userId || undefined} />;
}