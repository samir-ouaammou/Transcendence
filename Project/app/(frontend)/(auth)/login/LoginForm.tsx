"use client";

import { IoMdLogIn } from "react-icons/io";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { loginUserSchema } from "@/app/api/auth/utils/validationSchema";
import Alert from "@/app/(frontend)/(auth)/components/Alert";
import Spinner from "../components/Spinner";
import axios from "axios";
import Provides from "../components/Providers";
import Link from "next/link";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [success, setSuccess] = useState(false);
  const [clientError, setClientError] = useState("");
  const [louding, setlouding] = useState(false);
  const router = useRouter();

  const formSubmitHandeler = async (event: React.FormEvent) => {
    event.preventDefault();

    const validation = loginUserSchema.safeParse({ email, password });
    if (!validation.success) {
      return setClientError(validation.error.issues[0].message);
    }

    try {
      const response = await axios.post("/api/auth/login", { email, password });

      if (response.data.requires2FA) {
        router.push(`/login/2fa?userId=${response.data.userId}`);
        return;
      }

      if (response.data.success) {
        setClientError(response.data.message);
        setEmail("");
        setPassword("");
        setSuccess(true);
        router.replace("/feed");
        router.refresh();
        setlouding(true);
        localStorage.setItem("user", JSON.stringify(response.data.data));
        // dont touch this
        document.cookie = `userId=${response.data.data.id}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Strict`;
      } else {
        setClientError(response.data.message);
        setSuccess(false);
        setlouding(false);
      }
    } catch (error: any) {
      setClientError(error?.response?.data?.message);
      console.log(error);
      setSuccess(false);
      setlouding(false);
    }
  };

  return (
    <form onSubmit={formSubmitHandeler} className="flex flex-col gap-2">
      <div className="flex flex-col mb-3">
        <label htmlFor="email" className="p-1 font-bold text-slate-700">
          Email Address
        </label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Entre your email"
          className="border border-slate-500 rounded-lg px-2 py-1"
        />
      </div>

      <div className="flex flex-col">
        <label htmlFor="password" className="p-1 font-bold text-slate-700">
          Password
        </label>
        <input
          type="password"
          id="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Entre your password"
          className="border border-slate-500 rounded-lg px-2 py-1"
        />
        <div className="flex flex-col mt-2">
          <Link href={"/forgot-password"}>
            <p className="text-[#de3b40] underline hover:text-[#ff0008]">
              Forgot password
            </p>
          </Link>
        </div>
      </div>

      {clientError && (
        <Alert type={success ? "success" : "error"} message={clientError} />
      )}

      <button
        type="submit"
        disabled={louding}
        className="disabled:bg-[#fd9295] flex justify-center items-center bg-[#de3b40] hover:bg-[#f93d43] mt-4 mb-3 text-white cursor-pointer rounded-lg w-full p-2 text-xl"
      >
        {louding ? (
          <Spinner />
        ) : (
          <>
            <IoMdLogIn className="me-1 text-2xl mr-2" /> Login
          </>
        )}
      </button>

      <Provides />
    </form>
  );
}
