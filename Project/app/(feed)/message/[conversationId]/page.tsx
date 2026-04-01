import { getCurrentUser } from "@/lib/user.service";
import ChatClient from "./chatClient";

export default async function Page({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const resolvedParams = await params;
  const user = await getCurrentUser();

  return (
    <ChatClient
      conversationId={resolvedParams.conversationId}
      currentUserId={user.id}
    />
  );
}
