import { EmptyChatState } from "./components/chatList";

export default function MessagePage() {
  return (
    <div className="flex h-full items-center justify-center">
      <EmptyChatState />
    </div>
  );
}