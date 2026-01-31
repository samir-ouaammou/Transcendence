import type { Metadata } from "next";
import { Sidebar } from '@/app/(frontend)/components/Sidebar';
import "./globals.css";

export const metadata: Metadata = {
  title: "Transcendence",
  description: "Real-time chat application",
};

import TopBar from "@/app/(frontend)/components/topBar"; 


function BottomBar() {
  return (
    <div className="h-12 w-full border-t border-gray-200 bg-white" />
  );
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full w-full">
        <div className="flex h-full flex-col">

          <header className="h-[8%] w-full border-b border-gray-100 bg-white ">
            <TopBar />
          </header>

          <div className="flex flex-1 h-[86%] overflow-hidden">
            <aside className="">
              <Sidebar />
            </aside>

            <main className="flex-1 overflow-y-auto bg-gray-50">
              {children}
            </main>

          </div>
            <footer className="h-[6%] w-full border-t border-gray-200 bg-white flex items-center justify-center">
              <p className="text-sm text-[#3C3934]">
                © 2026 PinSpace. All rights reserved.
              </p>
            </footer>
        </div>
      </body>
      
    </html>
  );
}
