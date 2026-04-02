"use client";

import { useState } from "react";
import { loginUserSchema } from "@/app/api/auth/utils/validationSchema";
import { toast } from "react-toastify";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function ChangeEmailPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const validation = loginUserSchema.safeParse({
      email,
      password,
    });

    if (!validation.success) {
      toast.error(validation.error.issues[0].message);
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post("/api/user/change-email", {
        email,
        password,
      });

      if (response.data.success) {
        toast.success(response.data.message);
        setEmail("");
        setPassword("");
        setLoading(false);
        router.push("/feed/settings/profile/edit");
        router.refresh();
      } else {
        toast.error(response.data.message);
        setLoading(false);
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Something went wrong");
      setLoading(false);
    }
  };

  return (
    <section className="w-full h-full p-5 bg-gray-100 flex justify-center items-center">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 max-w-md w-full bg-white p-8 rounded-md shadow"
      >
        <div className="flex flex-col">
          <label htmlFor="email" className="p-1 font-bold text-slate-700">
            New Email
          </label>

          <input
            type="email"
            id="email"
            placeholder="New Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="border p-2 rounded"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="password" className="p-1 font-bold text-slate-700">
            Password
          </label>

          <input
            type="password"
            id="password"
            placeholder="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="border p-2 rounded"
          />
        </div>

        <button
          disabled={loading}
          className="bg-[#de3b40] hover:bg-[#f93d43] font-bold text-white p-2 rounded-md mt-2 cursor-pointer disabled:opacity-50"
        >
          {loading ? "Updating..." : "Change Email"}
        </button>
      </form>
    </section>
  );
}
