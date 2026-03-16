import { Sidebar } from "./components/Sidebar";
import { ToastContainer } from "react-toastify";
import SocketProvider from './providers/SocketProvider';
import { Search} from "lucide-react";
import { HiOutlinePlusSm } from "react-icons/hi";
import Link from 'next/link';


function SearchBar()
{
	return (
		<div className="flex justify-center mt-4 ml-[1.4%] w-[93.5%] mb-4">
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

			<div className="flex flex-col flex-1 ">
				<div className="flex flex-row">
					<SearchBar/>
				<Link
				href={'/create'}
				className="flex items-center mt-4 ml-[13.2px] bg-[#e53e4f] w-[43px] h-[40px]  justify-center rounded-[10px] hover:cursor-pointer"
				>
					<HiOutlinePlusSm size={30} color="white"/>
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

