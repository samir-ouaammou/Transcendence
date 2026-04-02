import BoardsGrid from "./components/boardGrid";
import { getCurrentUser } from "@/lib/user.service";
import CreateBoardButton from "./components/CreateBoardButton";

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
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">My Boards</h1>
          <CreateBoardButton userId={user.id} />
        </div>
      </div>

      <div className="min-h-screen bg-gray-50">
        <BoardsGrid userId={user.id} />
      </div>
    </div>
  );
}
