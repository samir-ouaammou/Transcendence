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
    <section className="w-full h-full p-5 bg-gray-100 flex justify-center items-center">
      <div className="flex flex-col gap-6 max-w-md w-full bg-white p-8 rounded-xl shadow">
        <h1 className="text-2xl font-bold text-center">Account Settings</h1>

        <div className="flex flex-col gap-4">
          <Link
            href="/settings/account/edit"
            className="w-full py-3 px-4 rounded-md border border-gray-200 hover:bg-gray-100 transition font-medium text-gray-700 text-center"
          >
            Edit Profile
          </Link>

          <Link
            href="/settings/account-management"
            className="w-full py-3 px-4 rounded-md border border-gray-200 hover:bg-gray-100 transition font-medium text-gray-700 text-center"
          >
            Account Management
          </Link>

          <Link
            href="/settings/privacy-policy"
            className="w-full py-3 px-4 rounded-md border border-gray-200 hover:bg-gray-100 transition font-medium text-gray-700 text-center"
          >
            Privacy Policy
          </Link>

          <button
            onClick={handleLogout}
            className="w-full py-3 px-4 rounded-md bg-[#de3b40] hover:bg-[#f93d43] transition text-white font-bold cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>
    </section>
  );
}
