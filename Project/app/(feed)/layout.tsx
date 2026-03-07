import Link from "next/link";
import { TopBar } from "./components/topBar";
import { Sidebar } from "./components/Sidebar";
import { ToastContainer } from "react-toastify";

export default function FrontendLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex items-center justify-between">
        <TopBar />
      </div>

      <div className="flex flex-1">
        <div className="hidden md:block">
          <Sidebar />
        </div>

        <ToastContainer theme="colored" position="top-center" />
        <main className="flex-1 md:ml-64 pt-18 p-6">{children}</main>
      </div>
    </div>
  );
}
