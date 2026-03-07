"use client";

import React, { useState } from "react";
import Image from "next/image";
import img from "@/public/default.png";
import { updateUserInfoSchema } from "@/app/api/auth/utils/validationSchema";
import { toast } from "react-toastify";
import axios from "axios";
import Link from "next/link";

type UpdateData = {
  username?: string;
  email?: string;
  about?: string;
  website?: string;
  image?: string;
};

type EditProfileFormProps = {
  user: UpdateData;
};

export default function EditProfileForm({ user }: EditProfileFormProps) {
  const [username, setUsername] = useState(user.username);
  const [about, setAbout] = useState(user.about);
  const [website, setWebsite] = useState(user.website);
  const [image, setImage] = useState<string | null>(null);

  const avatarSrc = user.image || img;
  const isUiAvatarSvg =
    typeof user.image === "string" && user.image.includes("ui-avatars.com");

  const formSubmitHandler = async (event: React.FormEvent) => {
    event.preventDefault();

    const normalizedUsername = (username ?? "").trim();
    const normalizedAbout = (about ?? "").trim();
    const normalizedWebsite = (website ?? "").trim();

    if (
      normalizedUsername === (user.username ?? "") &&
      normalizedAbout === (user.about ?? "") &&
      normalizedWebsite === (user.website ?? "")
    ) {
      toast.info("No changes detected. Nothing to save.");
      setUsername(user.username);
      setAbout(user.about);
      setWebsite(user.website);
      return;
    }

    const validation = updateUserInfoSchema.safeParse({
      username: normalizedUsername,
      about: normalizedAbout,
      website: normalizedWebsite,
    });

    if (!validation.success) {
      toast.error(validation.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    try {
      const response = await axios.post("/api/user/update", {
        username: normalizedUsername,
        about: normalizedAbout,
        website: normalizedWebsite,
      });

      if (response.data.success) {
        toast.success(response.data.message);
        setUsername(response.data.data.username);
        setAbout(response.data.data.about);
        setWebsite(response.data.data.website);
      } else {
        toast.error(response.data.message);
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message ?? "Update failed");
    }
  };

  const resetInfo = () => {
    setImage(avatarSrc as string);
    setUsername(user.username ?? "");
    setAbout(user.about ?? "");
    setWebsite(user.website ?? "");
    toast.success("All fields have been reset to their original values.");
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || event.target.files.length === 0) return;

    const file = event.target.files[0];
    setImage(URL.createObjectURL(file));
  };

  return (
    <>
      <div className="flex flex-col gap-6">
        <h1 className="font-bold text-3xl">Edit Profile</h1>
        <p>
          Update your profile information and customize how others see you on
          <span className="text-[#de3b40] font-bold"> PinSpace</span>
        </p>
        <hr className="text-slate-400" />
      </div>

      <div className="flex items-center gap-10">
        <Image
          className="w-25 h-25 object-cover rounded-full border-5 border-white"
          src={image || avatarSrc}
          alt="avatar"
          width={100}
          height={100}
          unoptimized={isUiAvatarSvg}
        />
        <label
          htmlFor="avatar-upload"
          className="py-1 px-2 flex justify-center rounded-md border-2 font-bold border-[#de3b40] text-[#de3b40] hover:text-white hover:bg-[#de3b40] cursor-pointer"
        >
          Change my avatar
        </label>
        <input
          id="avatar-upload"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageChange}
        />
      </div>

      <form onSubmit={formSubmitHandler} className="flex flex-col gap-3">
        <div className="flex flex-col">
          <label htmlFor="username" className="p-1 font-bold text-slate-700">
            Username
          </label>
          <input
            type="username"
            id="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Your username"
            className="border border-slate-500 rounded-md px-2 py-1"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="about" className="p-1 font-bold text-slate-700">
            About
          </label>
          <textarea
            id="about"
            value={about}
            onChange={(event) => setAbout(event.target.value)}
            placeholder="Your about"
            className="border border-slate-500 rounded-md px-2 py-1"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="website" className="p-1 font-bold text-slate-700">
            Website
          </label>
          <input
            type="website"
            id="website"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            placeholder="Your website"
            className="border border-slate-500 rounded-md px-2 py-1"
          />
        </div>

        <div className="p-3 rounded-md border border-slate-500 flex flex-col gap-2 mt-5">
          <h3 className="font-bold text-2xl">Account Security</h3>
          <p className="pb-5">Manage your email and password settings</p>
          <div>
            <p className="font-bold text-slate-700">Email Address</p>
            <div className="flex justify-between items-center">
              <p className="break-all">{user.email}</p>
              <Link
                className="ml-3 py-1 px-2 rounded-md border-2 font-bold border-[#de3b40] text-[#de3b40] hover:text-white hover:bg-[#de3b40] cursor-pointer"
                href="/settings/profile/change-email"
              >
                Change
              </Link>
            </div>
          </div>
          <hr className="text-slate-400" />
          <div>
            <p className="font-bold text-slate-700">Password</p>
            <div className="flex justify-between items-center">
              <p>**********</p>
              <Link
                className="py-1 px-2 rounded-md border-2 font-bold border-[#de3b40] text-[#de3b40] hover:text-white hover:bg-[#de3b40] cursor-pointer"
                href={"/settings/profile/change-password"}
              >
                Change
              </Link>
            </div>
          </div>
        </div>

        <div className="flex justify-end items-center mt-5 gap-10">
          <button
            className="py-2 px-4 text-white font-bold rounded-md bg-slate-900 hover:bg-slate-800 cursor-pointer"
            type="button"
            onClick={resetInfo}
          >
            Reset
          </button>
          <button
            type="submit"
            className="py-2 px-4 text-white font-bold rounded-md bg-[#de3b40] hover:bg-[#f93d43] cursor-pointer"
          >
            Save
          </button>
        </div>
      </form>
    </>
  );
}
