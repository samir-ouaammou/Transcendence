"use client";

import { useEffect, useState } from "react";
import { BoardsLoading, BoardsError, BoardsEmpty } from "./Helpers";
import BoardCard from "./Helpers";

interface Board {
  id: string;
  title: string;
  pins: { id: string; imageUrl: string }[];
  _count: { pins: number };
}

export default function BoardsGrid({ userId }: { userId: string }) {
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBoards() {
      try {
        const res = await fetch(`/api/users/${userId}/boards`);
        if (!res.ok) throw new Error("Failed to load boards");
        const data = await res.json();
        setBoards(data);
      } catch {
        setError("Could not load boards.");
      } finally {
        setLoading(false);
      }
    }
    fetchBoards();
  }, [userId]);

  if (loading) return <BoardsLoading />;
  if (error) return <BoardsError message={error} />;
  if (boards.length === 0) return <BoardsEmpty />;

  return (
    <div className="columns-2 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-6">
      {boards.map((board) => (
        <BoardCard key={board.id} board={board} />
      ))}
    </div>
  );
}
