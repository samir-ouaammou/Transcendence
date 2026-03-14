import type { Metadata } from "next";
import "./globals.css";
import AuthProvider from "./providers/AuthProvider";



export const metadata: Metadata = {
  title: "Transcendence",
  description: "Real-time chat application",
};


import TopBar from "@/app/(feed)/components/topBar"; 
import { Sidebar } from '@/app/(feed)/components/Sidebar';
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}

