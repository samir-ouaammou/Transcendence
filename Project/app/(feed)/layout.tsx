"use client";

import { TopBar } from './components/topBar';
import { Sidebar } from './components/Sidebar';
import SocketProvider from './providers/SocketProvider';
// import { useEffect , useState , useRef } from "react" ;
// import useSocket from "@/lib/socket";


export default function FrontendLayout({ children }: { children: React.ReactNode })
{
  return (
      <SocketProvider>
      <div className="flex flex-col h-screen border-2 border-black">
    
        <div className="flex-none items-center justify-between">
          <TopBar/>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <div className='hidden sm:block'>
            <Sidebar />
          </div>

        <main className="flex flex-1 p-6 overflow-auto">
          {children}
        </main>
      
        </div>
    </div>
      </SocketProvider>
  );  
}