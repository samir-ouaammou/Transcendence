"use client";

import { TopBar } from './components/topBar';
import { Sidebar } from './components/Sidebar';
import SocketProvider from './providers/SocketProvider';
import { Search} from "lucide-react";


function SearchBar()
{
	return (
		<div className="flex justify-center mt-4 ml-[5%] w-[80%]">
			<div className=" flex flex-1 items-center gap-2 sm:gap-3
				bg-gray-100 rounded-full px-3 sm:px-4 py-2
				border border-gray-200 ">
			<Search size={18} color={`#3C3934`} className="text-gray-600 flex-shrink-0  " />
			<input	type="text"
				placeholder="Search ..."
				className="bg-transparent outline-none placeholder:text-[#3C3934] text-sm sm:text-base w-full "/>
			</div>
		</div> )
}

export default function FrontendLayout({ children }: { children: React.ReactNode })
{
  return (
      <SocketProvider>
        <div className="flex h-screen">

			<div className='hidden sm:block'>
				<Sidebar />
			</div>

			<div className="flex flex-col flex-1">
				<SearchBar/>
				<main className="flex-1 p-6 overflow-auto">
				{children}
				</main>
			</div>
			

		</div>
      </SocketProvider>
  );  
}