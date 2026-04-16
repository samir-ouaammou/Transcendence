import type { Metadata } from "next";
import "./globals.css";
import AuthProvider from "./providers/AuthProvider";
import { ToastContainer } from "react-toastify";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  title: "PinSpace",
  description: "Real-time chat application",
  icons: {
    icon: "/logo1.png",
  },
};

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body>
        <ToastContainer theme="colored" position="top-center" />
        <AuthProvider>{children}</AuthProvider>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
