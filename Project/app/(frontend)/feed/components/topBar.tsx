"use client";

import { Bell } from "lucide-react";
import { Search } from "lucide-react";
import Image from "next/image";
import { FiMenu } from 'react-icons/fi';
import Link from 'next/link';
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import logo from '@/public/logo3.png'

































































export function TopBar() {
  const router = useRouter();
  function goToNotifications() {
    router.push("/notifications");
  }
  const searchParam = useSearchParams();
  const pathname = usePathname();

  const handleSearch = (str: string) => {
    if (pathname !== '/')
    {
      router.push(`/?query=${str.trim()}`);
      return;
    }
    const params = new URLSearchParams(searchParam);
    if (str.trim())
      params.set('query', str.trim());
    else
      params.delete('query');

    router.replace(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="fixed top-0 left-0 right-0 h-14 bg-white border-b z-50 grid w-full h-14 border-b border-gray-200 grid-cols-[20%_60%_20%] items-center">
      
      {}

      {}

      {}

    </div>
  );
}