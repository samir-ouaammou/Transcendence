"use client";

import ProfileHeader from "../component/header";
// import ProfileTabs from "../component/boottom";
import BoardsGrid from "@/app/(feed)/my_boards/components/boardGrid";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type Profile = {
  id: string;
  coverImage: string;
  image?: string;
  name: string;
  bio: string;
  pinsCount: number;
  followersCount: number;
  followingCount: number;
};


export default function BoardsPage() {
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [activeTab, setActiveTab] = useState<"boards" | "pins">("boards");

  useEffect(() => {
    if (!id) return;

    const fetchProfile = async () => {
      try {
        const res = await fetch(`/api/users/${id}`);

        if (!res.ok) throw new Error("Failed to fetch user");

        const data = await res.json();
        setProfile(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchProfile();
  }, [id]);

  if (!profile) return <div> Loading...</div>;

  return (
    <div className="flex flex-col h-full gap-1 outline outline-1 outline-pink-600 rounded-xl p-3 ">
        <div className="w-full ">
            <ProfileHeader
                profileId={profile.id}
                coverImage={profile.coverImage}
                avatar={profile.image}
                name={profile.name}
                bio={profile.bio}
                pins={profile.pinsCount}
                followers={profile.followersCount}
                following={profile.followingCount}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                />
        </div>
    </div>
  );
}