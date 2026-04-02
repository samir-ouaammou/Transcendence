"use client";

import toast, { Toaster } from 'react-hot-toast';
import { useState } from 'react';
import { useRouter } from "next/navigation";
import { createBoard } from "@/app/actions/boardActions";
import { getUserId } from '@/app/utils/auth';

export default function CreateBoardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please enter a board title");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("userId", getUserId());

    try {
      const response = await createBoard(formData);

      if (response.success) {
        toast.success(response.message || "Board created!");
        setTitle("");
        
        router.push('/feed/my_boards');
      } else {
        toast.error(response.error || "Failed to create board");
      }
    } catch (err) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen items-center justify-center p-4 bg-gray-50">
      <Toaster />
      
      <div className="bg-white w-full max-w-md rounded-3xl shadow-xl p-10">
        <h1 className="text-3xl font-bold text-center mb-8">Create New Board</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Board Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Travel Ideas, Recipes, Design Inspiration"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              minLength={3}
            />
            <p className="text-xs text-gray-500 mt-1">Give your board a clear name</p>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 py-3 text-gray-700 font-medium bg-gray-100 hover:bg-gray-200 rounded-xl transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !title.trim()}
              className={`flex-1 py-3 font-medium rounded-xl transition ${
                loading || !title.trim()
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-red-600 hover:bg-red-700 text-white"
              }`}
            >
              {loading ? "Creating..." : "Create Board"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
