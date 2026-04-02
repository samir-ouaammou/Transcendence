"use client";

import React, { useState } from "react";
import { BsPersonPlus } from "react-icons/bs";
import { registerUserSchema } from "@/app/api/auth/utils/validationSchema";
import { useRouter } from "next/navigation";
import Alert from "@/app/(frontend)/(auth)/components/Alert";
import Spinner from "../components/Spinner";
import axios from "axios";
import Provides from "../components/Providers";

export default function RegisterForm() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [clientError, setClientError] = useState("");
  const [success, setSuccess] = useState(false);
  const [louding, setlouding] = useState(false);
  const router = useRouter();

  const formSubmitHandeler = async (event: React.FormEvent) => {
    event.preventDefault();

    const validation = await registerUserSchema.safeParse({
      username,
      email,
      password,
      confirmPassword,
    });
    if (!validation.success) {
      return setClientError(validation.error.issues[0].message);
    }

    try {
      const response = await axios.post("/api/auth/register", {
        username,
        email,
        password,
        confirmPassword,
      });

      if (response.data.success) {
        setClientError(response.data.message);
        setUsername("");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
        setSuccess(true);
        router.push("/feed");
        router.refresh();
        setlouding(true);
        // dont touch this 
        localStorage.setItem("user", JSON.stringify(response.data.data));

        document.cookie = `userId=${response.data.data.id}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Strict`;
      } else {
        setClientError(response.data.message);
        setSuccess(false);
        setlouding(false);
      }
    } catch (error: any) {
      setClientError(error?.response?.data?.message);
      setSuccess(false);
      setlouding(false);
    }
  };

  return (
    <form onSubmit={formSubmitHandeler} className="flex flex-col gap-4">
      <div className="flex flex-col">
        <label htmlFor="username" className="p-1 font-bold text-slate-700">
          Username
        </label>
        <input
          type="username"
          id="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="Entre your username"
          className="border border-slate-500 rounded-md px-2 py-1"
        />
      </div>

      <div className="flex flex-col">
        <label htmlFor="email" className="p-1 font-bold text-slate-700">
          Email Address
        </label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Entre your email"
          className="border border-slate-500 rounded-md px-2 py-1"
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
          className="border border-slate-500 rounded-md px-2 py-1"
        />
      </div>

      <div className="flex flex-col">
        <label
          htmlFor="confirmPassword"
          className="p-1 font-bold text-slate-700"
        >
          Confirm password
        </label>
        <input
          type="password"
          id="confirmPassword"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          placeholder="Confirm your password"
          className="border border-slate-500 rounded-md px-2 py-1"
        />
      </div>

      {clientError && (
        <Alert type={success ? "success" : "error"} message={clientError} />
      )}

      <button
        type="submit"
        disabled={louding}
        className="disabled:bg-[#fd9295] flex justify-center items-center bg-[#de3b40] hover:bg-[#f93d43] mt-2 text-white cursor-pointer rounded-md w-full p-2 text-xl"
      >
        {louding ? (
          <Spinner />
        ) : (
          <>
            <BsPersonPlus className="me-1 text-2xl mr-2" /> Login
          </>
        )}
      </button>

      <Provides />
    </form>
  );
}
