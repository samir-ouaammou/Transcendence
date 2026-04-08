"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import RegisterForm from "./RegisterForm";
import logo from "@/public/logo.png";

export default function LoginPage() {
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
        className="shadow-2xl rounded-lg p-10 w-[400px] flex flex-col gap-4 cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        <Image
          className="m-auto"
          src={logo}
          alt="logo"
          width={60}
          height={60}
        />
        <h1 className="font-bold text-3xl text-gray-800 text-center header">
          Welcome to <span className="text-red-500">PinSpace</span>
        </h1>
        <p className="text-gray-500 m-auto w-fit">
          Fill in the form below to sign up
        </p>
        <div className="flex justify-center items-center border border-gray-400 rounded-md w-1/1">
          <button
            disabled
            className="w-1/2 p-2 rounded-md shadow-2xs cursor-not-allowed hover:bg-[#ffe5e5]"
          >
            Register
          </button>
          <button className="w-1/2 p-2 rounded-md cursor-pointer bg-gray-100 hover:bg-[#ffe5e5] overflow-hidden">
            <Link href={"/login"} className="w-full p-13">
              Login
            </Link>
          </button>
        </div>
        <RegisterForm />
        <p className=" text-gray-500 m-auto">
          Already have an account?
          <Link href={"/login"} className="text-red-500 underline ml-2">
            Login
          </Link>
        </p>
      </div>
    </section>
  );
}
