"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import axios from "axios";
import { validatedPasswordSchema } from "@/app/api/auth/utils/validationSchema";
import Alert from "@/app/(frontend)/(auth)/components/Alert";
import Spinner from "../components/Spinner";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const [loading, setLoading] = useState(false);

  const handleBackgroundClick = (e: React.MouseEvent<HTMLElement>) => {
    // Only navigate if clicking on the background itself, not the form
    if (e.target === e.currentTarget) {
      router.push("/feed");
    }
  };

  if (!token) {
    return (
      <div
        className="flex justify-center items-center min-h-screen cursor-pointer"
        onClick={handleBackgroundClick}
      >
        <h2 className="text-[#de3b40] text-xl font-bold">
          Invalid or missing token.
        </h2>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validatedPasswordSchema.safeParse({
      password,
      confirmPassword,
    });

    if (!validation.success) {
      setSuccess(false);
      return setMessage(validation.error.issues[0].message);
    }

    try {
      const response = await axios.post("/api/auth/reset-password", {
        token,
        password,
        confirmPassword,
      });

      if (response.data.success) {
        setLoading(true);
        setSuccess(true);
        setMessage(response.data.message);
        router.push("/login");
        router.refresh();
      } else {
        setLoading(true);
        setSuccess(false);
        setMessage(response.data.message);
      }
    } catch (error: any) {
      setLoading(true);
      setSuccess(false);
      setMessage(error?.response?.data?.message);
      console.log(error);
    }
  };

  return (
    <section
      className="flex justify-center items-center min-h-screen bg-white cursor-pointer"
      onClick={handleBackgroundClick}
    >
      <div
        className="shadow-2xl rounded-lg p-10 w-[400px] cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        <h1 className="text-2xl font-bold text-center mb-6">Reset Password</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="password"
            placeholder="New Password"
            className="border rounded-md p-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <input
            type="password"
            placeholder="Confirm Password"
            className="border rounded-md p-2"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          {message && (
            <Alert type={success ? "success" : "error"} message={message} />
          )}

          <button
            type="submit"
            disabled={loading}
            className="bg-[#de3b40] text-white p-2 rounded-md hover:bg-[#ff0008] disabled:bg-red-300"
          >
            {loading ? <Spinner /> : "Update Password"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="flex justify-center items-center min-h-screen"><Spinner /></div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
