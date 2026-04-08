"use client";

import {
  Sidebar,
  MobileSidebar,
  MobileBurgerButton,
} from "./components/Sidebar";
import { ToastContainer } from "react-toastify";
import SocketProvider from "./providers/SocketProvider";
import { Search, SlidersHorizontal, Check } from "lucide-react";
import { HiOutlinePlusSm } from "react-icons/hi";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useEffect } from "react";

function SearchBar() {
  const router = useRouter();
  const searchParam = useSearchParams();
  const pathname = usePathname();

  const handleSearch = (str: string) => {
    const params = new URLSearchParams(searchParam);
    if (str.trim()) params.set("query", str.trim());
    else params.delete("query");

    const targetPath = pathname === "/feed" ? pathname : "/feed";
    const next = params.toString();
    router.replace(next ? `${targetPath}?${next}` : targetPath);
  };
  return (
    <div className="mx-2 flex flex-1 sm:ml-[1.4%] sm:w-[93.5%]">
      <div
        className="flex flex-1 items-center gap-2 sm:gap-3
				bg-white rounded-xl px-4 py-2.5 shadow-sm
				border border-gray-200"
      >
        <Search
          size={18}
          color={`#3C3934`}
          className="text-gray-600 shrink-0"
        />
        <input
          type="text"
          placeholder="Search ..."
          defaultValue={searchParam.get("query")?.toString()}
          onChange={(e) => handleSearch(e.target.value)}
          className="bg-transparent outline-none placeholder:text-[#3C3934] text-sm sm:text-base w-full"
        />
      </div>
    </div>
  );
}

function Filter() {
  const [open, isOpen] = useState(false);

  const router = useRouter();
  const searchParam = useSearchParams();
  const pathname = usePathname();

  const currentSort = searchParam.get("sort") || "";
  const clickLiked = currentSort === "liked";
  const clickOld = currentSort === "old";
  const clickNew = currentSort === "new";

  const updateParams = (mutate: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParam.toString());
    mutate(params);
    const next = params.toString();
    router.replace(next ? `${pathname}?${next}` : pathname);
  };

  const handleClicks = (option: string) => {
    isOpen(false);
    if (option === "clear") {
      updateParams((params) => {
        params.delete("sort");
        params.delete("query");
        params.delete("tag");
      });
      return;
    }

    if (option === "liked") {
      updateParams((params) => {
        if (clickLiked) params.delete("sort");
        else params.set("sort", "liked");
      });
    }

    if (option === "old") {
      updateParams((params) => {
        if (clickOld) params.delete("sort");
        else params.set("sort", "old");
      });
    }

    if (option === "new") {
      updateParams((params) => {
        if (clickNew) params.delete("sort");
        else params.set("sort", "new");
      });
    }
  };

  return (
    <div className="relative mr-2">
      <button
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 shadow-sm transition-colors hover:bg-gray-50"
        onClick={() => isOpen(!open)}
        aria-label="Open filters"
      >
        <SlidersHorizontal size={20} className="peer" />
        <span className="pointer-events-none absolute left-1/2 top-full z-10 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-black px-2 py-1 text-xs font-medium text-white opacity-0 transition-opacity duration-200 peer-hover:opacity-100">
          Filters
        </span>
      </button>
      {open && (
        <div className="absolute left-1/2 top-full z-50 mt-2 flex h-auto w-36 -translate-x-1/2 flex-col items-start rounded-lg border border-gray-200 bg-white shadow-md">
          <button
            className="w-full flex justify-between items-center px-3 pt-3 cursor-pointer"
            onClick={() => handleClicks("liked")}
          >
            <span className="text-sm font-medium">Most liked</span>
            <div
              className={`w-3 h-3 rounded-full border border-black
              ${clickLiked ? `bg-[#E53E4F]` : `bg-white hover:bg-red-300`}`}
            ></div>
          </button>
          <button
            className="w-full flex justify-between items-center px-3 py-2 cursor-pointer"
            onClick={() => handleClicks("old")}
          >
            <span className="text-sm font-medium">Oldest</span>
            <div
              className={`w-3 h-3 rounded-full border border-black
              ${clickOld ? `bg-[#E53E4F]` : `bg-white hover:bg-red-300`}`}
            ></div>
          </button>
          <button
            className="w-full flex justify-between items-center px-3 pb-2 cursor-pointer"
            onClick={() => handleClicks("new")}
          >
            <span className="text-sm font-medium">Newest</span>
            <div
              className={`w-3 h-3 rounded-full border border-black
              ${clickNew ? `bg-[#E53E4F]` : `bg-white hover:bg-red-300`}`}
            ></div>
          </button>
          <button
            className="w-full py-2 text-sm font-medium hover:bg-red-300"
            onClick={() => handleClicks("clear")}
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const user = await res.json();
          setIsAuthenticated(!!user);
        } else {
          setIsAuthenticated(false);
        }
      } catch {
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    }
    checkAuth();
  }, []);

  return { isAuthenticated, isLoading };
}

export default function FrontendLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <SocketProvider>
      <div className="flex h-screen">
        {}
        {isAuthenticated && (
          <div className="hidden sm:block">
            <Sidebar />
          </div>
        )}

        {}
        {isAuthenticated && (
          <MobileSidebar
            isOpen={mobileMenuOpen}
            onClose={() => setMobileMenuOpen(false)}
          />
        )}

        <div className="flex flex-col flex-1">
          {isAuthenticated && (
            <div className="flex h-16 items-center gap-2 border-b border-gray-200 bg-white px-2 sm:px-3">
              {}
              <div className="sm:hidden">
                <MobileBurgerButton
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  isOpen={mobileMenuOpen}
                />
              </div>
              <SearchBar />
              <Filter />
              <Link
                href={"/feed/create"}
                className="group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e53e4f] transition-colors hover:cursor-pointer hover:bg-[#d73445]"
              >
                <HiOutlinePlusSm size={28} color="white" />
                <span className="pointer-events-none absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-black px-2 py-1 text-xs font-semibold text-white opacity-0 shadow-lg transition-all duration-200 group-hover:opacity-100 group-hover:-translate-y-0.5">
                  Create
                </span>
              </Link>
            </div>
          )}
          <main
            className={`flex-1 overflow-auto ${isAuthenticated ? "p-6" : ""}`}
          >
            {children}
          </main>
        </div>
      </div>
    </SocketProvider>
  );
}
