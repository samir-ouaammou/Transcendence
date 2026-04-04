"use client";

import { Sidebar, MobileSidebar, MobileBurgerButton } from "./components/Sidebar";
import { ToastContainer } from "react-toastify";
import SocketProvider from './providers/SocketProvider';
import { Search, SlidersHorizontal, Check } from "lucide-react";
import { HiOutlinePlusSm } from "react-icons/hi";
import Link from 'next/link';
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { escape } from "querystring";


function SearchBar() {
	const router = useRouter();
	const searchParam = useSearchParams();
	const pathname = usePathname();

	const handleSearch = (str: string) => {
		const params = new URLSearchParams(searchParam);
		if (str.trim())
			params.set('query', str.trim());
		else
			params.delete('query');

		router.replace(`${pathname}?${params.toString()}`)
	}
	return (
		<div className="flex justify-center mt-4 flex-1 mx-2 sm:ml-[1.4%] sm:w-[93.5%] mb-4">
			<div className="flex flex-1 items-center gap-2 sm:gap-3
				bg-gray-100 rounded-full px-3 sm:px-4 py-2
				border border-gray-200">
				<Search size={18} color={`#3C3934`} className="text-gray-600 flex-shrink-0" />
				<input type="text"
					placeholder="Search ..."
					defaultValue={searchParam.get('query')?.toString()}
					onChange={(e) => handleSearch(e.target.value)}
					className="bg-transparent outline-none placeholder:text-[#3C3934] text-sm sm:text-base w-full" />
			</div>
		</div>)
}

function Filter() {
	const [clickLiked, setClickLiked] = useState(false);
	const [clickOld, setClickOld] = useState(false);
	const [clickNew, setClickNew] = useState(false);
	const [open, isOpen] = useState(false);

	const router = useRouter();
	const searchParam = useSearchParams();
	const pathname = usePathname();

	const advancedSearch = (str: string, check: boolean) => {
		const params = new URLSearchParams(searchParam);

		if (check)
			params.set('sort', str.trim());
		else {
			params.delete('sort');
			params.delete('query');
			params.delete('tag');
		}
		if (pathname !== '/') {
			router.push(`/?${params.toString()}`);
			return;
		}
		router.replace(`${pathname}?${params.toString()}`)
	}

	const handleClicks = (option: string) => {
		if (option === "liked" && clickLiked)
			setClickLiked(false), advancedSearch('liked', false);
		else if (option === "liked" && !clickLiked)
			setClickLiked(true), setClickNew(false),
				setClickOld(false), advancedSearch('liked', true);

		if (option === "old" && clickOld)
			setClickOld(false), advancedSearch('old', false);
		else if (option === "old" && !clickOld)
			setClickLiked(false), setClickNew(false),
				setClickOld(true), advancedSearch('old', true);

		if (option === "new" && clickNew)
			setClickNew(false), advancedSearch('new', false);
		else if (option === "new" && !clickNew)
			setClickLiked(false), setClickNew(true),
				setClickOld(false), advancedSearch('new', true);

		if (option === "clear")
			advancedSearch('idk', false), setClickLiked(false),
				setClickNew(false), setClickOld(false);
	}

	return (
		<div className="relative h-16 px-4">
			<div className="flex items-center h-full mt-1">
				<button className="flex items-center transition cursor-pointer gap-1 "
					onClick={() => isOpen(!open)}>
					<SlidersHorizontal size={20} className="text-gray-600" />
					<span className="text-sm font-medium">Filters</span>
				</button>
			</div>
			{open &&
				<div className="bg-white absolute z-50 top-full w-30 left-1/2 -translate-x-1/2 h-auto flex flex-col items-start border-1 border-gray-300">
					<button className="w-full flex justify-between items-center px-2 pt-2 cursor-pointer"
						onClick={() => handleClicks("liked")}>
						<span className="text-sm font-medium">
							Most liked
						</span>
						<div className={`w-3 h-3 rounded-full border-1 border-black
							${clickLiked ? `bg-[#E53E4F]` : `bg-white hover:bg-red-300`}`}></div>
					</button>
					<button className="w-full flex justify-between items-center px-2 py-2 cursor-pointer"
						onClick={() => handleClicks("old")}>
						<span className="text-sm font-medium">
							Oldest
						</span>
						<div className={`w-3 h-3 rounded-full border-1 border-black
							${clickOld ? `bg-[#E53E4F]` : `bg-white hover:bg-red-300`}`}></div>
					</button>
					<button className="w-full flex justify-between items-center px-2 pb-2 cursor-pointer"
						onClick={() => handleClicks("new")}>
						<span className="text-sm font-medium">
							Newest
						</span>
						<div className={`w-3 h-3 rounded-full border-1 border-black
							${clickNew ? `bg-[#E53E4F]` : `bg-white hover:bg-red-300`}`}></div>
					</button>
					<button className="w-full  rouded-lg py-1 text-sm font-medium  hover:bg-red-300"
						onClick={() => handleClicks("clear")}>
						Clear all
					</button>
				</div>
			}
		</div>
	)
}

// Custom hook to check if user is authenticated via JWT cookies OR NextAuth
function useAuth() {
	const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		async function checkAuth() {
			try {
				const res = await fetch('/api/auth/me');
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

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
	const { isAuthenticated, isLoading } = useAuth();
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

	// Show loading state while checking auth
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

				{/* Desktop Sidebar - hidden on mobile */}
				{isAuthenticated && (
					<div className="hidden sm:block">
						<Sidebar />
					</div>
				)}

				{/* Mobile Sidebar */}
				{isAuthenticated && (
					<MobileSidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
				)}

				<div className="flex flex-col flex-1">
					{isAuthenticated && (
						<div className="flex flex-row items-center">
							{/* Mobile burger button */}
							<div className="sm:hidden ml-4 mt-4">
								<MobileBurgerButton onClick={() => setMobileMenuOpen(!mobileMenuOpen)} isOpen={mobileMenuOpen} />
							</div>
							<SearchBar />
							<Filter />
							<Link
								href={'/feed/create'}
								className="flex items-center mt-4 ml-[13.2px] mr-5 bg-[#e53e4f] w-[43px] h-[40px] justify-center rounded-[10px] hover:cursor-pointer flex-shrink-0"
							>
								<HiOutlinePlusSm size={30} color="white" />
							</Link>
						</div>
					)}
					<main className={`flex-1 overflow-auto ${isAuthenticated ? 'p-6' : ''}`}>
						{children}
					</main>
				</div>


			</div>
		</SocketProvider>
	);
}

