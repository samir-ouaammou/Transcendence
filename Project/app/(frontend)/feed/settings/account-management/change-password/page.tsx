"use client";

import { useState } from "react";
import { updatePasswordSchema } from "@/app/api/auth/utils/validationSchema";
import { toast } from "react-toastify";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const validation = updatePasswordSchema.safeParse({
      currentPassword,
      newPassword,
      confirmPassword,
    });

    if (!validation.success) {
      toast.error(validation.error.issues[0].message);
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post("/api/user/change-password", {
        currentPassword,
        newPassword,
        confirmPassword,
      });

      if (response.data.success) {
        toast.success(response.data.message);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        router.push("/feed/settings/profile/edit");
        router.refresh();
      } else {
        toast.error(response.data.message);
        setLoading(false);
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Something went wrong");
      setLoading(false);
    }
  };

  return (
    <section className="w-full h-full p-5 bg-gray-100 flex justify-center items-center">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 max-w-md w-full bg-white p-8 rounded-md shadow"
      >
        <div className="flex flex-col">
          <label
            htmlFor="currentPassword"
            className="p-1 font-bold text-slate-700"
          >
            Current password
          </label>
          <input
            type="password"
            id="currentPassword"
            placeholder="Current password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            className="border p-2 rounded"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="newPassword" className="p-1 font-bold text-slate-700">
            New password
          </label>

          <input
            type="password"
            id="newPassword"
            placeholder="New password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className="border p-2 rounded"
          />
        </div>

        <div className="flex flex-col">
          <label
            htmlFor="confirmNewPassword"
            className="p-1 font-bold text-slate-700"
          >
            Confirm new password
          </label>

          <input
            type="password"
            id="confirmNewPassword"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="border p-2 rounded"
          />
        </div>

        <button
          disabled={loading}
          className="bg-[#de3b40] hover:bg-[#f93d43] font-bold text-white p-2 rounded-md mt-2 cursor-pointer disabled:opacity-50"
        >
          {loading ? "Updating..." : "Change Password"}
        </button>
      </form>
    </section>
  );
}
