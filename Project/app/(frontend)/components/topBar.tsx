"use client";


import {Bell } from "lucide-react";
import { Search} from "lucide-react";
import Image from "next/image";

// function LeftLogo() {
//   return (
//     <div className="flex h-full w-full items-center justify-center px-4">
//       <Image
//         src="/logo3.png"
//         alt="Transcendence logo"
//         width={0}
//         height={0}
//         sizes="100vh"
//         className="h-[85%] w-auto object-contain sm:h-11 md:h-12 lg:h-14"
//         priority
//       />
//     </div>
//   );
// }
function LeftLogo() {
  return (
    <div className="flex h-full w-full items-center justify-center px-8 sm:px-6 md:px-8">
      <Image
        src="/logo3.png"
        alt="Transcendence logo"
        width={0}
        height={0}
        sizes="(max-width: 640px) 64px, (max-width: 1024px) 8px, 110px"
        className="h-[80%] w-auto max-h-[90%] object-contain"
        priority
      />
    </div>
  );
}

export default function TopBar() {
  return (
    <div className="flex h-full w-full items-center">

      <div className="
        w-[9%]
        min-w-[120px]
        max-w-[240px]
        shrink-0 flex items-center">
        <LeftLogo />
      </div>

    
      <div className="
        flex-1 flex items-center justify-center px-4 sm:px-6
        text-white
      ">
        <div className="flex w-full max-w-3xl items-center gap-4">
          <div className="
            flex flex-1 items-center gap-2 sm:gap-3
            bg-gray-100 rounded-full px-3 sm:px-4 py-2
            border border-gray-200 focus-within:border-blue
          ">
            <Search size={18} className="text-gray-600 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search ..."
              className="bg-transparent outline-none text-black placeholder:text-gray-600 text-sm sm:text-base w-full h-[38px]"
            />
          </div>
        </div>
      </div>


      <div className="
        shrink-0
        flex items-center justify-end gap-3 sm:gap-5 px-4 sm:px-6 md:px-8
        text-grey-600 !mr-[1.4%]

      ">
        <button
          className="chat:flexp-2 rounded-full hover:bg-white/20 transition"
          aria-label="Notification"
        >
          <Bell size={20} />
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="
            w-8 h-8 sm:w-9 sm:h-9
            bg-white/25 rounded-full flex items-center justify-center
            font-medium text-sm sm:text-base
          ">
            PIC
          </div>
        </div>
      </div>

    </div>
  );
}