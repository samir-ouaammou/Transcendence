import { getCurrentUser } from "@/lib/user.service";
import { redirect } from "next/navigation";
import ChatClient from "./chatClient";

export default async function Page({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const resolvedParams = await params;
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <ChatClient
      conversationId={resolvedParams.conversationId}
      currentUserId={user.id}
    />
  );
}
