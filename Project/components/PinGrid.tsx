'use client';

import { useState } from "react";

interface Pin {
    id: string;
    imageUrl: string;
}

export default function PinGrid({ pins }: { pins: Pin[] }) {

    const [activePin, setActivePin] = useState<Pin | null>(null);

    return (
        <div className="relative min-h-screen w-full">
            <div className=" columns-6 gap-4">
                {pins.map((value) => (
                    <div key={value.id} 
                        onClick={() => {
                            console.log("the pin is printed\n")
                            setActivePin(value)
                        }}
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
                <div className="fixed inset-0 z-50 flex items-center
                                justify-center bg-black/80"
                     onClick={() => setActivePin(null)} >
                    <div
                        className=""
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img
                            src={activePin.imageUrl}
                            alt="Pinterest Pin"
                            className="max-h-[85vh]"
                            />
                    </div>
                </div>
            )}
        </div>

    );
}