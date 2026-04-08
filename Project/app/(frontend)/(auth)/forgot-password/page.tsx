"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import ForgotPasswordForm from "./ForgotPasswordForm";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const handleBackgroundClick = (e: React.MouseEvent<HTMLElement>) => {
    if (e.target === e.currentTarget) {
      router.push("/feed");
    }
  };

  return (
    <section
      className="flex justify-center items-center min-h-screen bg-white cursor-pointer"
      onClick={handleBackgroundClick}
    >
      <div
        className="shadow-2xl rounded-lg p-10 w-[400] flex flex-col gap-4 cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        <h1 className="font-bold text-3xl text-gray-800 text-center header">
          Forgot password
        </h1>
        <div className="flex justify-center items-center border border-gray-400 rounded-md">
          <button className="w-1/2 p-2 rounded-md cursor-pointer bg-gray-100 hover:bg-[#ffe5e5] overflow-hidden">
            <Link href={"/login"} className="w-full h-full p-13">
              Login
            </Link>
          </button>
          <button className="w-1/2 p-2 rounded-md cursor-pointer bg-gray-100 hover:bg-[#ffe5e5] overflow-hidden">
            <Link href={"/register"} className="w-full h-full p-13">
              Register
            </Link>
          </button>
        </div>
        <ForgotPasswordForm />
        <p className=" text-gray-500 m-auto">
          Do not have an account?
          <Link href={"/register"} className="text-red-500 underline ml-2">
            Create one now
          </Link>
        </p>
      </div>
    </section>
  );
}
