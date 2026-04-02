import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/user.service";

export default async function Page() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  redirect(`/feed/profile/${user.id}`);
}
