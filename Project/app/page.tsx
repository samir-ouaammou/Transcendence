"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const ideas = [
  {
    text: "weeknight dinner idea",
    color: "text-amber-600",
    tags: [
      "dinner",
      "food",
      "cooking",
      "recipe",
      "pasta",
      "meal",
      "steak",
      "salad",
    ],
  },
  {
    text: "home decor idea",
    color: "text-emerald-600",
    tags: [
      "homedecor",
      "interior",
      "livingroom",
      "furniture",
      "bedroom",
      "homedesign",
      "decor",
      "house",
    ],
  },
  {
    text: "new outfit idea",
    color: "text-blue-600",
    tags: [
      "mensfashion",
      "womenswear",
      "streetwear",
      "dresses",
      "menswear",
      "fashion",
      "suits",
      "outfit",
    ],
  },
  {
    text: "green thumb idea",
    color: "text-green-700",
    tags: [
      "gardening",
      "plants",
      "houseplants",
      "garden",
      "succulents",
      "flowers",
      "botanical",
      "nature",
    ],
  },
];

export default function LandingPage() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % ideas.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-white flex flex-col relative overflow-x-hidden">
      {}
      <nav className="fixed top-0 w-full flex items-center justify-between p-6 px-8 z-50 bg-white/80 backdrop-blur-md">
        <div className="flex items-center gap-2 relative z-10">
          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white font-bold text-xl cursor-default">
            P
          </div>
          <span className="text-xl font-bold text-red-600 tracking-tight cursor-default">
            PinSpace
          </span>
        </div>

        <div className="hidden md:flex absolute inset-x-0 mx-auto w-max items-center font-bold text-gray-800 text-lg">
          <button
            onClick={(e) => {
              e.preventDefault();
              document
                .getElementById("about")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="hover:text-red-600 transition-colors cursor-pointer"
          >
            About
          </button>
        </div>

        <div className="flex items-center gap-4 relative z-10">
          <Link
            href="/login"
            className="px-4 py-2 bg-red-600 text-white font-semibold rounded-full hover:bg-red-700 transition"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 bg-gray-200 text-gray-900 font-semibold rounded-full hover:bg-gray-300 transition"
          >
            Sign up
          </Link>
        </div>
      </nav>

      {}
      <div className="flex flex-col lg:flex-row w-full max-w-[1500px] mx-auto min-h-[900px] pt-40 lg:pt-32">
        {}
        <main className="w-full lg:w-1/2 flex flex-col justify-center items-start text-left pl-12 pr-4 lg:pl-36 lg:pr-8 z-20 pb-32 mt-4 lg:-mt-20">
          <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-gray-900 mb-4">
            Get your next
          </h1>
          <div className="h-20 lg:h-24 overflow-hidden relative w-full flex justify-start">
            {ideas.map((idea, i) => (
              <h2
                key={idea.text}
                className={`absolute text-4xl lg:text-5xl font-bold tracking-tight transition-all duration-1000 ${idea.color} ${
                  index === i
                    ? "opacity-100 translate-y-0 scale-100"
                    : i < index
                      ? "opacity-0 -translate-y-12 scale-95"
                      : "opacity-0 translate-y-12 scale-95"
                }`}
              >
                {idea.text}
              </h2>
            ))}
          </div>
        </main>

        {}
        <div className="w-full lg:w-1/2 relative h-[1000px] lg:h-auto lg:min-h-screen px-4 lg:pr-12 pt-16">
          {ideas.map((idea, ideaIndex) => (
            <div
              key={idea.text}
              className={`absolute inset-0 flex gap-6 px-4 transition-opacity duration-1000 ease-in-out ${
                index === ideaIndex
                  ? "opacity-100 z-10"
                  : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              {}
              <div className="flex flex-col gap-6 animate-slide-up w-1/3">
                <img
                  src={`https://loremflickr.com/400/320/${idea.tags[0]}?lock=1`}
                  alt=""
                  className="w-full h-80 object-cover rounded-3xl shadow-lg border-4 border-white/50"
                />
                <img
                  src={`https://loremflickr.com/400/480/${idea.tags[1]}?lock=2`}
                  alt=""
                  className="w-full h-[30rem] object-cover rounded-3xl shadow-lg border-4 border-white/50"
                />
                <img
                  src={`https://loremflickr.com/400/320/${idea.tags[2]}?lock=9`}
                  alt=""
                  className="w-full h-72 object-cover rounded-3xl shadow-lg border-4 border-white/50"
                />
              </div>
              {}
              <div className="flex flex-col gap-6 animate-slide-up-delayed w-1/3 mt-32">
                <img
                  src={`https://loremflickr.com/400/384/${idea.tags[2]}?lock=3`}
                  alt=""
                  className="w-full h-96 object-cover rounded-3xl shadow-lg border-4 border-white/50"
                />
                <img
                  src={`https://loremflickr.com/400/256/${idea.tags[3]}?lock=4`}
                  alt=""
                  className="w-full h-64 object-cover rounded-3xl shadow-lg border-4 border-white/50"
                />
                <img
                  src={`https://loremflickr.com/400/400/${idea.tags[6]}?lock=10`}
                  alt=""
                  className="w-full h-80 object-cover rounded-3xl shadow-lg border-4 border-white/50"
                />
              </div>
              {}
              <div className="flex flex-col gap-6 animate-slide-up w-1/3 mt-12">
                <img
                  src={`https://loremflickr.com/400/288/${idea.tags[4]}?lock=5`}
                  alt=""
                  className="w-full h-72 object-cover rounded-3xl shadow-lg border-4 border-white/50"
                />
                <img
                  src={`https://loremflickr.com/400/320/${idea.tags[5]}?lock=6`}
                  alt=""
                  className="w-full h-80 object-cover rounded-3xl shadow-lg border-4 border-white/50"
                />
                <img
                  src={`https://loremflickr.com/400/384/${idea.tags[7]}?lock=11`}
                  alt=""
                  className="w-full h-96 object-cover rounded-3xl shadow-lg border-4 border-white/50"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {}
      <section
        id="about"
        className="w-full bg-slate-50 border-t border-gray-200 py-32 px-8 flex flex-col justify-center items-center text-center mt-20 relative z-20"
      >
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-8">
          <div className="w-20 h-20 bg-red-600 rounded-full flex flex-shrink-0 items-center justify-center text-white font-bold text-4xl shadow-xl shadow-red-600/40">
            P
          </div>
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight leading-tight">
            Your Digital Canvas
          </h2>
          <p className="text-xl lg:text-2xl text-gray-600 leading-relaxed font-medium max-w-3xl">
            PinSpace is the world’s most dynamic visual discovery platform.
            Designed for those who crave endless inspiration—from weeknight
            dinner recipes to modern home decor, effortless fashion styling to
            pristine botanical gardens. We believe every great idea starts with
            a single pin.
          </p>
          <Link
            href="/register"
            className="mt-8 px-8 py-3 bg-red-600 text-white font-bold rounded-full text-lg hover:bg-red-700 transition shadow-xl shadow-red-600/30 hover:scale-105 transform duration-300"
          >
            Start Exploring Today
          </Link>
        </div>
      </section>

      <style jsx>{`
        @keyframes slide-up {
          0% {
            transform: translateY(150px);
            opacity: 0;
          }
          100% {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .animate-slide-up {
          animation: slide-up 1.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-slide-up-delayed {
          animation: slide-up 1.5s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards;
          opacity: 0;
        }
      `}</style>
    </div>
  );
}
