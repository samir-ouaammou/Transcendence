"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { validatedPasswordSchema } from "@/app/api/auth/utils/validationSchema";
import Alert from "../components/Alert";
import Spinner from "../components/Spinner";

export default function SetPasswordPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    const validation = validatedPasswordSchema.safeParse({
      password,
      confirmPassword,
    });

    if (!validation.success) {
      setSuccess(false);
      return setMessage(validation.error.issues[0].message);
    }

    try {
      const response = await axios.post("/api/auth/complete-account", {
        password,
        confirmPassword,
      });

      if (response.data.success) {
        setSuccess(true);
        setMessage(response.data.message);
        setLoading(true);
        router.push("/feed");
        router.refresh();
      } else {
        setSuccess(false);
        setMessage(response.data.message);
        setLoading(false);
      }
    } catch (error: any) {
      setSuccess(false);
      setMessage(error?.response?.data?.message);
      setLoading(false);
    }
  };

  const handleBackgroundClick = (e: React.MouseEvent<HTMLElement>) => {
    // Only navigate if clicking on the background itself, not the form
    if (e.target === e.currentTarget) {
      router.push("/feed");
    }
  };

  return (
    <div
      className="flex justify-center items-center min-h-screen bg-white cursor-pointer"
      onClick={handleBackgroundClick}
    >
      <form
        onSubmit={handleSubmit}
        className="shadow-2xl rounded-lg p-10 w-[400] flex flex-col gap-4 cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        <h1 className="text-2xl font-bold text-center">Set Your Password</h1>

        <input
          type="password"
          placeholder="New Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="border p-2 rounded"
        />

        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          className="border p-2 rounded"
        />

        {message && (
          <Alert type={success ? "success" : "error"} message={message} />
        )}

        <button
          type="submit"
          disabled={loading}
          className="disabled:bg-red-300 flex justify-center items-center bg-[#de3b40] hover:bg-[#f93d43] text-white p-2 rounded"
        >
          {loading ? <Spinner /> : "Save Password"}
        </button>
      </form>
    </div>
  );
}
