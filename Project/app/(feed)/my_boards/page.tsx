import BoardsGrid from "./components/boardGrid";
import { getCurrentUser } from "@/lib/auth";

export default async function MyBoardsPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Please sign in to view your boards.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <BoardsGrid userId={user.id} />
    </div>
  );
}