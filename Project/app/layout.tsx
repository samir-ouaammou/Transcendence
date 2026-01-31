import type { Metadata } from "next";
import "./globals.css";



export const metadata: Metadata = {
  title: "Transcendence",
  description: "Real-time chat application",
};

// export default function RootLayout({
//   children,
// }: Readonly<{
//   children: React.ReactNode;
// }>) {
//   return (
//     <html lang="en" className="h-full w-full">
//       <body className="flex h-full w-full">
//         <BackPage />
//         <main className="flex-1">
//           {children}
//         </main>
//       </body>
//     </html>
//   );
// }


import TopBar from "@/app/(frontend)/components/topBar"; 


export function Sidebar() {
  return (
    <nav className="flex h-full flex-col p-4 gap-2">
    </nav>
  );
}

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

          <header className="h-14 w-full border-b border-gray-100 bg-white ">
            <TopBar />
          </header>

          <div className="flex flex-1 overflow-hidden">
            <aside className="hidden lg:block w-64 border-r bg-gray-100 border-gray-100">
              <Sidebar />
            </aside>

            <main className="flex-1 overflow-y-auto bg-gray-50">
              {children}
            </main>

          </div>
          <footer className="h-12 w-full border-t border-gray-200 bg-white" />
        </div>
      </body>
      
    </html>
  );
}
