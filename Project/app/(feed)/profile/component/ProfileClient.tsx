"use client";

import { useState } from "react";
import ProfileHeader from "../component/header";

export default function ProfileClient({ profile }: { profile: any }) {
  const [activeTab, setActiveTab] = useState<"boards" | "pins">("boards");

  return (
    <div className="flex flex-col h-full gap-1 p-3">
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
  );
}