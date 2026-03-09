"use client";

import Link from "next/link";
import axios from "axios";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const response = await axios.post("/api/user/logout");
      if (response.data.success) {
        toast.success(response.data.message);
        router.push("/login");
      } else {
        toast.error(response.data.message);
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message ?? "Logout account failed");
    }
  };

  return (
    <section className="w-full h-full p-5 bg-gray-100 rounded-md flex flex-col gap-10">
      <div className="flex flex-col gap-8">
        <Link
          className="w-1/1 text-center py-2 px-4 text-white font-bold rounded-md bg-[#de3b40] hover:bg-[#f93d43] cursor-pointer"
          href={"/settings/account/edit"}
        >
          Edit Profile
        </Link>

        <Link
          className="w-1/1 text-center py-2 px-4 text-white font-bold rounded-md bg-[#de3b40] hover:bg-[#f93d43] cursor-pointer"
          href={"/settings/account-management"}
        >
          Account management
        </Link>

        <button
          onClick={handleLogout}
          className="w-1/1 text-center py-2 px-4 text-white font-bold rounded-md bg-[#de3b40] hover:bg-[#f93d43] cursor-pointer"
        >
          Logout
        </button>
      </div>
    </section>
  );
}
