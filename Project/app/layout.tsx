import type { Metadata } from "next";
import "./globals.css";
import AuthProvider from "./providers/AuthProvider";



export const metadata: Metadata = {
  title: "Transcendence",
  description: "Real-time chat application",
};


import TopBar from "@/app/(feed)/components/topBar"; 
import { Sidebar } from '@/app/(feed)/components/Sidebar';


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}

