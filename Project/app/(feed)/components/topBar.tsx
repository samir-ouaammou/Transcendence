"use client";

import { Bell } from "lucide-react";
import { Search } from "lucide-react";
import Image from "next/image";
import { FiMenu } from 'react-icons/fi';
import Link from 'next/link';
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import logo from '@/public/logo3.png'


// function LeftLogo() {
//   return (
//     <div className="flex h-full w-full items-center !ml-6 px-4">
//       <Link
//         href="/menu"
//         aria-label="Open menu"
//         className="sm:hidden flex items-center justify-center"
//       >
//         <FiMenu size={24} className="text-gray-800" />
//       </Link>

//       <Link href="/" className="hidden sm:block">
//         <Image
//           src="/logo3.png"
//           alt="Transcendence logo"
//           width={0}
//           height={0}
//           sizes="(max-width: 640px) 64px, (max-width: 1024px) 80px, 110px"
//           className="h-[80%] w-auto object-contain"
//           priority
//         />
//       </Link>
//     </div>
//   );
// }

// function GetProfile() {
//   const router = useRouter();
//   const [avatar, setAvatar] = useState<string | null>(null);

//   useEffect(() => {
//     async function loadUser() {
//       const res = await fetch("/api/auth/me");
//       const user = await res.json();
//       setAvatar(user.image);
//     }

//     loadUser();
//   }, []);

//   function goToBoard() {
//     router.push("/boards");
//   }

//   return (
//     <div
//       onClick={goToBoard}
//       role="button"
//       tabIndex={0}
//       onKeyDown={(e) => e.key === "Enter" && goToBoard()}
//       className="w-8 h-8 sm:w-9 sm:h-9 bg-gray-200 rounded-full flex items-center justify-center cursor-pointer overflow-hidden hover:opacity-90 transition"
//     >
//       <img
//         src={avatar ? `/${avatar}` : "/default.png"}
//         alt="User avatar"
//         className="w-full h-full object-cover"
//       />
//     </div>
//   );
// }



export function TopBar() {
  const router = useRouter();
  function goToNotifications() {
    router.push("/notifications");
  }
  const searchParam = useSearchParams();
  const pathname = usePathname();

  const handleSearch = (str: string) => {
    if (pathname !== '/')
    {
      router.push(`/?query=${str.trim()}`);
      return;
    }
    const params = new URLSearchParams(searchParam);
    if (str.trim())
      params.set('query', str.trim());
    else
      params.delete('query');

    router.replace(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="fixed top-0 left-0 right-0 h-14 bg-white border-b z-50 grid w-full h-14 border-b border-gray-200 grid-cols-[20%_60%_20%] items-center">
      
      {/* <div className="flex items-center gap-4 min-w-0">
        <LeftLogo />
      </div> */}

      {/* <div className="flex justify-center min-w-0">
          <div className="
            flex flex-1 items-center gap-2 sm:gap-3
            bg-gray-100 rounded-full px-3 sm:px-4 py-2
            border border-gray-200 focus-within:border-blue
          ">
            <Search size={18} className="text-gray-600 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search ..."
              className="bg-transparent outline-none placeholder:text-gray-600 text-sm sm:text-base w-full"
            />
          </div>
      </div> */}

      {/* <div className="flex justify-end !mr-4 gap-3 min-w-0">
        <button
          onClick={goToNotifications}
          className="hidden lg:block rounded-full hover:bg-gray-100 transition"
          aria-label="Notifications"
        >
          <Bell size={20} />
        </button>

        <div className="w-8 h-8 sm:w-9 sm:h-9 bg-gray-200 rounded-full flex items-center justify-center">
          <GetProfile />
        </div>
      </div> */}

    </div>
  );
}