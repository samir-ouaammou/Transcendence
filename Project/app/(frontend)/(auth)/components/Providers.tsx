"use client";

import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { signIn } from "next-auth/react";

type Provider = "google" | "github";

export default function Providers() {
  const loginHandler = (provider: Provider) => {
    signIn(provider, { callbackUrl: "/" });
  };

  return (
    <div className="flex justify-center items-center gap-6 mt-2">
      <div
        onClick={() => loginHandler("google")}
        className="border bg-[#fef6f6] hover:bg-[#ffe9e9] rounded-md px-4 py-1 cursor-pointer w-1/2 flex justify-center items-center"
      >
        <FcGoogle className="text-4xl" />
      </div>

      <div
        onClick={() => loginHandler("github")}
        className="border bg-[#fef6f6] hover:bg-[#ffe9e9] rounded-md px-4 py-1 cursor-pointer w-1/2 flex justify-center items-center"
      >
        <FaGithub className="text-4xl" />
      </div>
    </div>
  );
}
