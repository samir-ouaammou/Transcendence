"use client";

import toast, { Toaster } from "react-hot-toast";
import { useState, useEffect, useRef } from "react";
import { createPin } from "@/app/actions/pinActions";
import { useRouter, useSearchParams } from "next/navigation";

interface Board {
  id: string;
  title: string;
}

export default function PinPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedBoardId = searchParams.get("boardId");

  const [loading, setLoading] = useState(false);
  const [boards, setBoards] = useState<Board[]>([]);
  const [loadingBoards, setLoadingBoards] = useState(true);
  const [selectedBoardId, setSelectedBoardId] = useState<string>(
    preselectedBoardId || "",
  );
  const submitGuardRef = useRef(false);

  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBoards() {
      try {
        const res = await fetch("/api/auth/me");
        if (!res.ok) {
          setLoadingBoards(false);
          return;
        }
        const userData = await res.json();
        if (userData.id) {
          const boardsRes = await fetch(`/api/users/${userData.id}/boards`);
          if (boardsRes.ok) {
            const boardsData = await boardsRes.json();
            setBoards(boardsData);
          }
        }
      } catch (error) {
        console.error("Error fetching boards:", error);
      } finally {
        setLoadingBoards(false);
      }
    }
    fetchBoards();
  }, []);

  const MAX_FILE_SIZE = 5 * 1024 * 1024;
  const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (file.size > MAX_FILE_SIZE) {
        toast.error(
          `File too large. Max 5MB. Got ${(file.size / 1024 / 1024).toFixed(2)}MB`,
        );
        e.target.value = "";
        return;
      }

      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error(
          `Invalid file type. Allowed: JPG, PNG, WebP. Got ${file.type}`,
        );
        e.target.value = "";
        return;
      }

      setImagePreview(URL.createObjectURL(file));
    }
  };
  const [formData, setFormData] = useState({
    title: "",
    link: "",
    tags: "",
    description: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const isFormValid = formData.title.trim().length >= 3;
  const hasSelectedImage = imagePreview !== null;
  const canSubmit = isFormValid && hasSelectedImage;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading || submitGuardRef.current || !canSubmit) {
      return;
    }

    submitGuardRef.current = true;
    setLoading(true);

    const dataToSend = new FormData();
    dataToSend.append("title", formData.title);
    dataToSend.append("description", formData.description);

    const trimmedLink = formData.link.trim();
    if (trimmedLink) {
      dataToSend.append("link", trimmedLink);
    }

    if (selectedBoardId) {
      dataToSend.append("boardId", selectedBoardId);
    }

    const tagss = formData.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag !== "");

    tagss.forEach((value) => {
      dataToSend.append("tags", value);
    });

    const fileInput = document.getElementById("pin-upload") as HTMLInputElement;
    if (fileInput?.files?.[0]) {
      dataToSend.append("image", fileInput.files[0]);
    }

    try {
      const response = await createPin(dataToSend);

      if (response.success) {
        setFormData({ title: "", link: "", tags: "", description: "" });
        setImagePreview(null);
        setSelectedBoardId("");
        if (fileInput) fileInput.value = "";

        toast.success(selectedBoardId ? "Pin saved to board!" : "Pin saved!");
        setTimeout(() => {
          router.replace("/feed");
        }, 1000);
      } else {
        toast.error(response.error || "Error creating a pin!");
      }
    } catch (err) {
      toast.error("Error: creating a pin!");
    } finally {
      setLoading(false);
      submitGuardRef.current = false;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <Toaster />
      <div className="flex bg-white w-full max-w-5xl rounded-3xl shadow-xl overflow-hidden min-h-[600px]">
        <div className="group relative w-3/5 border-2 border-dashed border-gray-200 bg-gray-50 rounded-3xl flex items-center justify-center overflow-hidden hover:bg-[#ffe5e5] transition-colors">
          <label
            htmlFor="pin-upload"
            className="relative z-10 w-full h-full flex items-center justify-center flex-col cursor-pointer"
          >
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Preview"
                className="absolute inset-0 h-full w-full object-contain p-6"
              />
            ) : (
              <div className="relative z-10 flex flex-col items-center justify-center text-center p-6">
                <div className="mb-4 text-gray-400">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-10 h-10"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
                    />
                  </svg>
                </div>

                <p className="text-sm font-bold text-gray-700">
                  Click to upload or drag and drop
                </p>

                <p className="mt-8 text-xs text-gray-400 max-w-[220px] leading-relaxed">
                  Recommendation: Use high-quality .jpg files less than 50MB.
                </p>
              </div>
            )}

            <div className="pointer-events-none absolute top-6 left-1/2 z-20 -translate-x-1/2 rounded-full bg-black/75 px-4 py-2 text-xs font-semibold text-white opacity-0 shadow-lg backdrop-blur-sm transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0">
              Click here to upload
            </div>

            <input
              id="pin-upload"
              name="image"
              type="file"
              onChange={handleImageChange}
              className="sr-only"
            />
          </label>
        </div>

        <form
          onSubmit={handleSubmit}
          className="w-2/5 flex flex-col justify-center  p-10 gap-6"
        >
          <div className="flex flex-col gap-6">
            <h1 className="text-center text-3xl font-bold">Upload pin</h1>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="pin-title"
                className="text-[10px] uppercase font-bold "
              >
                title
              </label>
              <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                id="pin-title"
                type="text"
                placeholder="give your pin a good title! (min. 3 characters)"
                className="border p-3 rounded-lg"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="pin-Link"
                className="text-[10px] uppercase font-bold "
              >
                Link (optional)
              </label>
              <input
                name="link"
                id="pin-Link"
                value={formData.link}
                onChange={handleChange}
                type="text"
                placeholder="add a link if you have one"
                className="border p-3 rounded-lg"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="pin-Tags"
                className="text-[10px] uppercase font-bold "
              >
                Tags
              </label>
              <input
                name="tags"
                id="pin-Tags"
                value={formData.tags}
                onChange={handleChange}
                type="text"
                placeholder="add tags, e.g, cat, travel, nature (comma-separated)"
                className="border p-3 rounded-lg"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="pin-Description"
                className="text-[10px] uppercase font-bold "
              >
                Description
              </label>
              <input
                name="description"
                id="pin-sescription"
                value={formData.description}
                onChange={handleChange}
                type="text"
                placeholder="Tell everyone what your Pin is about..."
                className="border p-3 rounded-lg"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="pin-board"
                className="text-[10px] uppercase font-bold "
              >
                Add to Board (Optional)
              </label>
              <select
                id="pin-board"
                value={selectedBoardId}
                onChange={(e) => setSelectedBoardId(e.target.value)}
                className="border p-3 rounded-lg bg-white text-gray-700"
                disabled={loadingBoards}
              >
                <option value="">No board - just save the pin</option>
                {boards.map((board) => (
                  <option key={board.id} value={board.id}>
                    {board.title}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                {loadingBoards
                  ? "Loading your boards..."
                  : boards.length === 0
                    ? "You don't have any boards yet"
                    : "Select a board to organize this pin"}
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-4">
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                setFormData({ title: "", link: "", tags: "", description: "" })
              }
              className="px-6 py-2 bg-gray-100 font-bold rounded-full"
            >
              Cancel
            </button>
            <button
              disabled={!canSubmit || loading}
              type="submit"
              className={`px-6 py-2 font-bold rounded-full transition-colors 
              ${
                canSubmit && !loading
                  ? "bg-red-500 text-white cursor-pointer hover:bg-red-600"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              {loading ? "Saving ..." : "Save pin"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
