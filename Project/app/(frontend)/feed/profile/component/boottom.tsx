"use client";

import PinGrid from "@/components/PinGrid";

export function GetTabs({
  activeTab,
  setActiveTab,
}: {
  activeTab: "boards" | "pins";
  setActiveTab: (tab: "boards" | "pins") => void;
}) {
  return (
    <div className="flex flex-col items-center w-full bg-gray-100 rounded-xl">
      <div className="grid grid-cols-2 w-full h-9">
        <button
          onClick={() => setActiveTab("boards")}
          className={`m-1 rounded-md text-sm font-medium transition ${
            activeTab === "boards" ? "text-black bg-white " : "text-gray-600 "
          }`}
        >
          Boards
        </button>

        <button
          onClick={() => setActiveTab("pins")}
          className={`m-1 rounded-md text-sm font-medium transition ${
            activeTab === "pins" ? "text-black bg-white" : "text-gray-600"
          }`}
        >
          Pins
        </button>
      </div>
    </div>
  );
}

export function Pins({ userId }: { userId: string }) {
  return <PinGrid userId={userId} ownerId={userId} />;
}
