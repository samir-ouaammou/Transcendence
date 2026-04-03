"use client";

import { useEffect, useState } from "react";
import Link from "next/link"
import Image from "next/image"
import { X, Maximize2, Heart, MessageCircle } from "lucide-react"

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

type Pin = {
  id: string
  title: string
  description?: string
  imageUrl: string
  board?: {
    id: string
    title: string
  }
  user?: {
    id: string
    username: string
    image?: string
  }
  _count?: {
    likes: number
    comments: number
  }
  tags?: string[]
}

export function Pins({ userId }: { userId: string }) {
  const [pins, setPins] = useState<Pin[]>([])
  const [loading, setLoading] = useState(true)
  const [activePin, setActivePin] = useState<Pin | null>(null)
  const [showFullImage, setShowFullImage] = useState(false)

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
    return (
      <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="mb-4 break-inside-avoid">
            <div className="bg-gray-200 rounded-2xl animate-pulse" style={{ height: `${150 + Math.random() * 150}px` }} />
          </div>
        ))}
      </div>
    )
  }

  if (pins.length === 0) {
    return <div className="text-gray-500 text-center py-12">No pins yet</div>
  }

  return (
    <>
      {/* Masonry Grid */}
      <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-4">
        {pins.map((pin) => (
          <div 
            key={pin.id}
            onClick={() => {
              setActivePin(pin);
              setShowFullImage(false);
            }}
            className="group relative mb-4 break-inside-avoid cursor-pointer bg-gray-100 rounded-2xl overflow-hidden max-h-[400px]"
          >
            <img
              src={pin.imageUrl}
              alt={pin.title || "Pin"}
              className="rounded-2xl w-full object-cover object-top bg-gray-200"
              loading="lazy"
              style={{ minHeight: '100px' }}
              onLoad={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement!.style.display = 'none';
              }}
            />
            {/* Hover overlay */}
            <div className="opacity-0 group-hover:opacity-100 
              transition-opacity duration-300 ease-in-out
              absolute bg-gradient-to-t from-black/60 via-transparent to-transparent inset-0 rounded-2xl">
              {/* Pin title on hover */}
              {pin.title && (
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <p className="text-white text-sm font-medium truncate">
                    {pin.title}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Full screen image viewer */}
      {showFullImage && activePin && (
        <div 
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={() => setShowFullImage(false)}
        >
          <button
            onClick={() => setShowFullImage(false)}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
          >
            <X size={24} className="text-white" />
          </button>
          <img
            src={activePin.imageUrl}
            alt={activePin.title || "Full size image"}
            className="max-w-[95vw] max-h-[95vh] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Pin Detail Modal */}
      {activePin && !showFullImage && (
        <div 
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => {
            setActivePin(null);
            setShowFullImage(false);
          }}
        >
          <div 
            className="flex flex-row bg-white h-[85vh] w-[65vw] max-w-5xl overflow-hidden rounded-[24px] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Image section */}
            <div className="bg-[#1a1a1a] w-[55%] flex-shrink-0 flex items-center justify-center relative group/image">
              <img
                src={activePin.imageUrl}
                alt={activePin.title || "Pinterest Pin"}
                className="max-w-full max-h-full object-contain p-4 cursor-pointer"
                onClick={() => setShowFullImage(true)}
              />
              {/* View full size button */}
              <button
                onClick={() => setShowFullImage(true)}
                className="absolute bottom-4 right-4 p-2 bg-white/90 hover:bg-white 
                         rounded-full shadow-lg opacity-0 group-hover/image:opacity-100 
                         transition-opacity duration-200"
                title="View full size"
              >
                <Maximize2 size={20} className="text-gray-700" />
              </button>
            </div>

            {/* Details section */}
            <div className="flex flex-col h-full flex-1 min-w-0 border-l border-gray-100 overflow-hidden">
              <div className="flex-1 p-6 flex flex-col overflow-y-auto">
                
                {/* User info */}
                {activePin.user && (
                  <div 
                    className="flex items-center gap-3 mb-5 cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => {
                      if (activePin.user?.id) {
                        window.location.href = `/feed/profile/${activePin.user.id}`;
                      }
                    }}
                  >
                    <div className="w-11 h-11 rounded-full overflow-hidden flex-shrink-0 ring-2 ring-gray-100">
                      <img
                        src={activePin.user.image || "/default-avatar.png"}
                        alt="user avatar"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-semibold text-sm text-gray-900 truncate hover:underline">
                        {activePin.user.username}
                      </span>
                      <p className="text-xs text-gray-400">View profile</p>
                    </div>
                  </div>
                )}

                <hr className="border-gray-100 mb-5" />

                {/* Title */}
                <h1 className="text-2xl font-bold text-gray-900 mb-2 break-words leading-tight">
                  {activePin.title || "Untitled"}
                </h1>

                {/* Description */}
                {activePin.description && (
                  <p className="text-sm text-gray-600 leading-relaxed mb-5">
                    {activePin.description}
                  </p>
                )}

                {/* Tags */}
                {activePin.tags && activePin.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {activePin.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1.5 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <hr className="border-gray-100" />

                {/* Stats */}
                <div className="flex gap-3 my-3">
                  <div className="bg-gray-100 gap-1 px-5 py-2.5 rounded-full flex items-center">
                    <Heart size={18} className="text-gray-600" />
                    <span className="font-bold text-sm text-gray-900">
                      {activePin._count?.likes || 0}
                    </span>
                  </div>
                  <div className="bg-gray-100 gap-1 px-5 py-2.5 rounded-full flex items-center">
                    <MessageCircle size={18} className="text-gray-600" />
                    <span className="font-bold text-sm text-gray-900">
                      {activePin._count?.comments || 0}
                    </span>
                  </div>
                </div>

                {/* Board info */}
                {activePin.board && (
                  <div className="mt-4">
                    <span className="text-sm text-gray-500">Saved in: </span>
                    <Link
                      href={`/feed/board/${activePin.board.id}`}
                      className="text-blue-600 hover:underline font-medium"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {activePin.board.title}
                    </Link>
                  </div>
                )}

                {/* View full pin page link */}
                <div className="mt-auto pt-6">
                  <Link
                    href={`/feed/pin/${activePin.id}`}
                    className="inline-block px-6 py-2.5 bg-red-500 hover:bg-red-600 
                              text-white rounded-full font-medium transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    View Pin
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}