"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function Login2FA() {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handle2FA = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    try {
      const response = await axios.post("/api/auth/2fa/verify", { token: otp });

      if (response.data.success) {
        router.push("/feed");
      } else {
        setError(response.data.message);
      }
    } catch (error: any) {
      setError(error?.response?.data?.message || "2FA verification failed");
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
      className="w-full h-screen p-5 flex justify-center items-center bg-gray-100 cursor-pointer"
      onClick={handleBackgroundClick}
    >
      <form
        onSubmit={handle2FA}
        className="flex flex-col gap-6 max-w-md w-full bg-white p-8 rounded shadow-lg cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        <h1 className="text-2xl font-bold text-center text-gray-800">
          Two-Factor Authentication
        </h1>

        <p className="text-center text-gray-600 text-sm">
          Enter the 6-digit code from your authenticator app to continue.
        </p>

        <input
          type="text"
          placeholder="Enter your 2FA code"
          value={otp}
          onChange={(event) => setOtp(event.target.value)}
          className="border p-2 rounded text-center text-md"
        />

        {error && <p className="text-red-500 text-center">{error}</p>}

        <button
          type="submit"
          className="bg-[#de3b40] hover:bg-[#f93d43] text-white p-3 rounded text-md font-bold cursor-pointer"
        >
          Verify
        </button>
      </form>
    </div>
  );
}
