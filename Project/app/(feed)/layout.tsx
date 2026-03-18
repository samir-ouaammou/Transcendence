"use client";

import { Sidebar } from "./components/Sidebar";
import { ToastContainer } from "react-toastify";
import SocketProvider from './providers/SocketProvider';
import { Search, SlidersHorizontal } from "lucide-react";
import { HiOutlinePlusSm } from "react-icons/hi";
import Link from 'next/link';
import { useRouter, useSearchParams, usePathname } from "next/navigation";


function SearchBar() {
	const router = useRouter();
	const searchParam = useSearchParams();
	const pathname = usePathname();

	const handleSearch = (str: string) => {
		if (pathname !== '/') {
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
		<div className="flex justify-center mt-4 ml-[1.4%] w-[93.5%] mb-4">
			<div className=" flex flex-1 items-center gap-2 sm:gap-3
				bg-gray-100 rounded-full px-3 sm:px-4 py-2
				border border-gray-200 ">
				<Search size={18} color={`#3C3934`} className="text-gray-600 flex-shrink-0  " />
				<input type="text"
					placeholder="Search ..."
					defaultValue={searchParam.get('query')?.toString()}
					onChange={(e) => handleSearch(e.target.value)}
					className="bg-transparent outline-none placeholder:text-[#3C3934] text-sm sm:text-base w-full " />
			</div>
		</div>)
}

function Filter() {
	return (
		<button className="flex items-center gap-2 px-4 py-2 transition cursor-pointer">
			<SlidersHorizontal size={20} className="text-gray-600" />
			<span className="text-sm font-medium">Filters</span>
		</button>
	)
}

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
	return (
		<SocketProvider>
			<div className="flex h-screen">

				<div className='hidden sm:block'>
					<Sidebar />
				</div>

				<div className="flex flex-col flex-1 ">
					<div className="flex flex-row">
						<SearchBar />
						<Filter />
						<Link
							href={'/create'}
							className="flex items-center mt-4 ml-[13.2px] bg-[#e53e4f] w-[43px] h-[40px]  justify-center rounded-[10px] hover:cursor-pointer"
						>
							<HiOutlinePlusSm size={30} color="white" />
						</Link>
					</div>
					<main className="flex-1 p-6 overflow-auto">
						{children}
					</main>
				</div>


			</div>
		</SocketProvider>
	);
}

