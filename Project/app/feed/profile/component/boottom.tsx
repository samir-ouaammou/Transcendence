"use client";

import { useEffect, useState } from "react";
import Link from "next/link"

export function GetTabs({ activeTab, setActiveTab }: { activeTab: "boards" | "pins", setActiveTab: (tab: "boards" | "pins") => void }) {
    return (
      <div className="flex flex-col items-center w-full bg-gray-100 rounded-xl">

        <div className="grid grid-cols-2 w-full h-9">
          <button
            onClick={() => setActiveTab("boards")}
            className={`m-1 rounded-md text-sm font-medium transition ${
              activeTab === "boards"
                ? "text-black bg-white "
                : "text-gray-600 "
            }`}
          >
            Boards
          </button>

          <button
            onClick={() => setActiveTab("pins")}
            className={`m-1 rounded-md text-sm font-medium transition ${
              activeTab === "pins"
                ? "text-black bg-white"
                : "text-gray-600"
            }`}
          >
            Pins
          </button>
        </div>
      </div>

    );
}

import Image from "next/image"

type Pin = {
  id: string
  title: string
  imageUrl: string
  board: {
    id: string
    title: string
  }
}

export function Pins({ userId }: { userId: string }) {
  const [pins, setPins] = useState<Pin[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchPins() {
      const res = await fetch(`/api/users/${userId}/pins`)
      if (!res.ok) return

      const data = await res.json()
      setPins(data)
      setLoading(false)
    }

    fetchPins()
  }, [userId])

  if (loading) {
    return <div className="text-gray-500 text-center">Loading pins...</div>
  }

  if (pins.length === 0) {
    return <div className="text-gray-500 text-center">No pins yet</div>
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {pins.map((pin) => (
        <Link
          key={pin.id}
          href={`/pins/${pin.id}`}////////////////////////////// must be replaced with pindetail
        className="rounded-lg overflow-hidden">
          <Image
            src={pin.imageUrl}
            alt={pin.title}
            width={400}
            height={400}
            className="object-cover w-full h-full"
          />
          </Link>
      ))}
    </div>
  )
}