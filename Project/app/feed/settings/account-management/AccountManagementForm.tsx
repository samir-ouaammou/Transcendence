"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { useRouter } from "next/navigation";

type UpdateData = {
  email?: string;
};

type EditProfileFormProps = {
  user: UpdateData;
};

export default function AccountManagementForm({ user }: EditProfileFormProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    try {
      const res = await axios.delete("/api/user/delete-account");
      if (res.data.success) {
        toast.success(res.data.message);
        setTimeout(() => {
          router.push("/login");
        }, 2000);
      } else {
        toast.success(res.data.message);
        setConfirmDelete(false);
      }
    } catch (error: any) {
      toast.error(error?.res?.data?.message ?? "Delete account failed");
      setConfirmDelete(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <h3 className="font-bold text-3xl">Account Security</h3>
      <p>Manage your email and password settings</p>
      <hr className="text-slate-400" />
      <div>
        <p className="font-bold text-slate-700">Email Address</p>
        <div className="flex justify-between items-center">
          <p className="break-all">{user.email}</p>
          <Link
            className="ml-3 py-1 px-2 rounded-md border-2 font-bold border-[#de3b40] text-[#de3b40] hover:text-white hover:bg-[#de3b40] cursor-pointer"
            href="/feed/settings/account-management/change-email"
          >
            Change
          </Link>
        </div>
      </div>
      <div>
        <p className="font-bold text-slate-700">Password</p>
        <div className="flex justify-between items-center">
          <p>**********</p>
          <Link
            className="py-1 px-2 rounded-md border-2 font-bold border-[#de3b40] text-[#de3b40] hover:text-white hover:bg-[#de3b40] cursor-pointer"
            href={"/feed/settings/account-management/change-password"}
          >
            Change
          </Link>
        </div>
      </div>

      <div className="fixed bottom-12 right-12">
        <button
          onClick={() => setConfirmDelete(true)}
          className="bg-[#de3b40] text-white px-4 py-2 rounded-md hover:bg-[#f93d43] cursor-pointer"
        >
          Delete Account
        </button>

        {confirmDelete && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-1337">
            <div className="bg-white p-6 rounded-lg shadow-lg w-[400px]">
              <h2 className="text-lg font-semibold mb-2">Delete Account</h2>

              <p className="text-sm text-gray-500 mb-4">
                Are you sure you want to delete your account? This action cannot
                be undone.
              </p>

              <div className="flex justify-around gap-3">
                <button
                  onClick={() => setConfirmDelete(false)}
                  className="py-1 px-2 rounded-md border-2 font-bold border-[#de3b40] text-[#de3b40] hover:text-white hover:bg-[#de3b40] cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-[#de3b40] text-white rounded-md hover:bg-[#f93d43] cursor-pointer"
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
