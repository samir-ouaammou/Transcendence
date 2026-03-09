"use client";

import { useState } from "react";


export default function ProfileTabs() {
  const [activeTab, setActiveTab] = useState<"boards" | "pins">("boards");

  return (
    <div className="flex flex-col items-center w-full m-4 py-2 border-t border-gray-200">
    </div>
  );
}