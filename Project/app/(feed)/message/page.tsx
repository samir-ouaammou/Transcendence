// app/chat/page.tsx
import { EmptyChatState } from "./components/chatList";

export default function ChatPage() {
  return (
    <div className="flex h-full items-center justify-center">
      <EmptyChatState />
    </div>
  );
}
