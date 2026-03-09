import Image from "next/image";
import { useEffect, useState } from "react";


export function GetImage({ coverImage }: { coverImage: string }) {
    return (
        
        <div className="relative  mx-auto rounded-xl  w-full aspect-[5/1] border border-gray-200">
            <Image
                src={coverImage}
                alt="cover"
                fill
                unoptimized
                className="object-cover rounded-xl"
            />
        </div>
    );
}

export function GetAvatar({ avatar }: { avatar?: string }) {
    return (
        
        <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-white">
          <Image
            src={avatar || "/default.png"}
            alt="avatar"
            fill
            className="object-cover"
          />
        </div>
    );
}

export function GetName({ name }: { name: string }) {
    return (
        <h2 className="mt-3 text-2xl font-semibold">
            {name}
        </h2>
    );
}

export function GetBio({ bio }: { bio: string }) {
    return (
        <p className="text-gray-600 text-center max-w-md mt-2 text-sm">
            {bio}
        </p>
    );
}

export function GetStats({ pins, followers, following }: { pins: number, followers: number, following: number }) {
    return (
        <div className="flex gap-10 mt-6 text-center">
          <div>
            <p className="font-semibold text-lg">{pins}</p>
            <p className="text-gray-500 text-sm">Pins</p>
          </div>

          <div>
            <p className="font-semibold text-lg">{followers}</p>
            <p className="text-gray-500 text-sm">Followers</p>
          </div>

          <div>
            <p className="font-semibold text-lg">{following}</p>
            <p className="text-gray-500 text-sm">Following</p>
          </div>
        </div>
    );
}

export function EditProfile() {
    return (
        <div className="mt-4">
            <button className="px-4 py-2 border border-gray-300 rounded-xl text-sm hover:bg-gray-100 transition">
                Edit Profile
            </button>
        </div>
    );
}
import ProfileTabs from "../component/boottom";

export default function ProfileHeader({
        coverImage,
        avatar,
        name,
        bio,
        pins,
        followers,
        following,
        }: {
        coverImage: string;
        avatar?: string;
        name: string;
        bio: string;
        pins: number;
        followers: number;
        following: number;
    }) {
    return (
    <div className="rounded-xl h-full pt-6 px-10 border border-green-200">
        <GetImage coverImage={coverImage} />
        <div className="flex flex-col items-center -mt-12">
            <GetAvatar avatar={avatar} />
            <GetName name={name} />
            <GetBio bio={bio} />
            < EditProfile/>
            <GetStats pins={pins} followers={followers} following={following} />
        </div>
        <ProfileTabs/>
    </div>
    );
}

