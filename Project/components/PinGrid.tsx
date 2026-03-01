'use client';

import { useState, useEffect } from "react";
import { Heart } from 'lucide-react';
import { METHODS } from "http";
import { getUserId } from "@/app/utils/auth";

interface Pin {
    id: string;
    imageUrl: string;
    title?: string | null;
    tags: string[];
    description?: string | null;
    user?: {      // remove '?' after 
        username: string | null;
        image?: string | null;
    };
    _count?: {
        likes: number;
    };
    likes?: any[];
}

export default function PinGrid({ pins }: { pins: Pin[] }) {

    const [activePin, setActivePin] = useState<Pin | null>(null);
    const [liked, setlike] = useState(false);
    const [likeCount, setLikeCount] = useState(0);

    const handleLike = async () => {
        try {
            const response = await fetch('/api/like', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    pinId: activePin?.id,
                    userId: getUserId()
                })
            });
            const data = await response.json();
            if (data.action === 'like')
            {
                setlike(true);
                setLikeCount(prev => prev + 1);
            }
            else
            {
                setlike(false);
                setLikeCount(prev => prev - 1);
            }
        }
        catch (error)
        {
            console.error("Failed to save like to PostgreSQL");
        }
    };

    useEffect(() => {
        if (activePin) {
            setLikeCount(activePin._count?.likes || 0);
            const hasLiked = (activePin.likes?.length || 0) > 0;
            setlike(hasLiked);
        }
    }, [activePin?.id]);

    return (
        <div className="relative min-h-screen w-full">
            <div className=" columns-6 gap-4">
                {pins.map((value) => (
                    <div key={value.id}
                        onClick={() => setActivePin(value)}
                        className="group relative mb-4 break-inside-avoid cursor-pointer">
                        <img
                            className="rounded-lg h-auto w-full"
                            src={value.imageUrl}
                            loading="lazy"
                            alt="Pinterest Pin"
                        />
                        <div className="opacity-0 group-hover:opacity-100 
                          transition-opacity duration-300 ease-in-out
                          absolute bg-black/40 inset-0 rounded-lg">
                        </div>
                    </div>
                ))}
            </div>
            {activePin && (
                <div className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => setActivePin(null)}>

                    <div className="flex flex-row bg-white h-[85vh] w-[65vw] max-w-5xl
                  overflow-hidden rounded-[24px] shadow-2xl"
                        onClick={(e) => e.stopPropagation()}>

                        {/* Left image panel */}
                        <div className="bg-[#1a1a1a]  w-[55%] flex-shrink-0 flex items-center justify-center p-4">
                            <img
                                src={activePin.imageUrl}
                                alt="Pinterest Pin"
                                className="max-w-full max-h-full object-contain rounded-[16px]" />
                        </div>

                        {/* Right info panel */}
                        <div className="flex flex-col h-full flex-1 min-w-0 border-l border-gray-100">

                            <div className="flex-1 overflow-y-auto p-6">

                                <div className="flex items-center justify-between mb-5">

                                    <div className="flex items-center gap-3 cursor-pointer min-w-0 flex-1">
                                        <div className="w-11 h-11 rounded-full overflow-hidden flex-shrink-0 ring-2 ring-gray-100">
                                            <img
                                                src={activePin.user?.image || ""}
                                                alt="user avatar"
                                                className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <span className="font-semibold text-sm text-gray-900 truncate">
                                                {activePin.user?.username}
                                            </span>
                                            <p className="text-xs text-gray-400">10M followers</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                                        <button className="bg-gray-200 hover:bg-gray-300 text-black font-bold 
                                        py-2 px-5 rounded-full cursor-pointer transition-colors text-sm">
                                            Follow
                                        </button>
                                    </div>
                                </div>

                                <hr className="border-gray-100 mb-5" />

                                <h1 className="text-2xl font-bold text-gray-900 mb-2 break-words leading-tight">
                                    {activePin.title}
                                </h1>

                                <p className="text-sm text-gray-600 leading-relaxed mb-5">
                                    {activePin.description}
                                </p>

                                <div className="flex flex-wrap gap-2 mb-4">
                                    {activePin.tags.map((value) => (
                                        <span key={value}
                                            className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200
                                            text-gray-700 text-xs font-semibold rounded-full
                                            cursor-pointer transition-colors">
                                            {value}
                                        </span>
                                    ))}
                                </div>

                                <hr className="border-gray-100 mb-5" />

                                <div className="flex gap-3">
                                    <button className="bg-gray-100 gap-1 px-5 py-2.5 
                                            rounded-full hover:bg-gray-200 flex items-center"
                                        onClick={handleLike}>
                                        <Heart
                                            size={18}
                                            className={`transition-colors ${liked ? `fill-red-500 text-red-500` : `text-gray-600`}`} />
                                        <span className="font-bold text-sm text-gray-900">
                                            {likeCount}
                                        </span>
                                    </button>
                                    <button className="bg-gray-100 px-4 py-2 
                                            rounded-full hover:bg-gray-200">
                                        comment
                                    </button>
                                </div>

                            </div>

                            <div className="border-t border-gray-100 p-4 bg-white">
                                <input
                                    type="text"
                                    placeholder="Add a comment..."
                                    className="w-full px-4 py-2.5 rounded-full border border-gray-200 
                                    text-sm focus:outline-none focus:border-gray-400 bg-gray-50" />
                            </div>

                        </div>
                    </div>
                </div>
            )}
        </div>

    );
}