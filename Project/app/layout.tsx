import type { Metadata } from "next";
import "./globals.css";
import AuthProvider from "./providers/AuthProvider";
import { Sidebar } from '@/app/(feed)/components/Sidebar';
import { ToastContainer } from "react-toastify";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
    title: "Transcendence",
    description: "Real-time chat application",
};


const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body>
        <ToastContainer theme="colored" position="top-center" />
        <AuthProvider>
            {children}
        </AuthProvider>
      </body>
    </html>
  );
}

