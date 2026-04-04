'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Bell, Settings, MessageSquare, ImagePlus, LayoutDashboard } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { IoMdClose as CloseIcon } from "react-icons/io";
import { IoLogOutOutline as LogoutIcon } from "react-icons/io5";
import { User, NavItem, UserSideProps } from "@/lib/types";
import { toast } from 'react-toastify';

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home, path: '/feed' },
  { id: 'boards', label: 'Boards', icon: LayoutDashboard, path: '/feed/my_boards' },
  { id: 'create', label: 'Create', icon: ImagePlus, path: '/feed/create' },
];

const INSIGHTS_ITEMS: NavItem[] = [
  { id: 'notifications', label: 'Notifications', icon: Bell, path: '/feed/notifications' },
  { id: 'message', label: 'Message', icon: MessageSquare, path: '/feed/message' },
];

const BOTTOM_NAV_ITEMS: NavItem[] = [
  { id: 'settings', label: 'Settings & Support', icon: Settings, path: '' },
];

const NavItemComponent = ({ item, isExpanded, KeepActivation, notifCount, messageCount }: { item: NavItem; isExpanded: boolean; KeepActivation: boolean | null; notifCount?: number; messageCount?: number }) => {
  const pathname = usePathname();
  const isActive = pathname === item.path;
  const Icon = item.icon;

  return (
    <div className="relative group flex justify-center w-full my-1">
      <Link
        href={item.path}
        className={`flex items-center gap-2 p-2 rounded-lg transition-colors
          ${isActive || KeepActivation ? 'bg-[#ffe5e5] text-rose-600 font-medium' : 'text-gray-700 hover:bg-[#ffe5e5]'}`}>
        <Icon size={20} />

        <span className="absolute left-full ml-2 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium bg-black text-white border border-black rounded px-2 py-1 z-50">
          {item.label}
        </span>

        {item.label === "Notifications" && notifCount !== undefined && notifCount > 0 && (
          <span className="absolute top-0 right-[10%] min-w-[18px] h-4 px-1.5 flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-medium">
            {notifCount > 99 ? "99+" : notifCount}
          </span>
        )}

        {item.label === "Message" && messageCount !== undefined && messageCount > 0 && (
          <span className="absolute top-0 right-[10%] min-w-[18px] h-4 px-1.5 flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-medium">
            {messageCount > 99 ? "99+" : messageCount}
          </span>
        )}
      </Link>
    </div>
  );
};

function GetUser() {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
    async function getUser() {
      const res = await fetch(`/api/auth/me`);
      const currentuser = await res.json();
      setUser({
        userName: currentuser.username,
        userImage: currentuser.image,
        userEmail: currentuser.email,
        userState: currentuser.isOnline
      });
    }
    getUser();
  }, []);
  return user;
}

function UserSide({ display, onMouseEnter, onMouseLeave }: UserSideProps) {
  const user = GetUser();
  const router = useRouter();
  if (!user) return null;

  return (
    <div className="flex flex-col items-center gap-1" onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
      <div className="relative">
        <img
          src={user.userImage}
          alt="image"
          className="w-[35px] h-[35px] rounded-full hover:cursor-pointer"
          onClick={() => router.push("/feed/profile/me")}
        />
        <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${user.userState ? "bg-green-500" : "bg-gray-400"}`} />
      </div>
      <span className="text-xs font-semibold" style={{ display }}>{user.userName}</span>
    </div>
  );
}

export const Sidebar = () => {
  const [openUserMenu, setOpenUserMenu] = useState(false);
  const [openSettings, setOpenSettings] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const [messageCount, setMessageCount] = useState(0);
  const userCloseTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();
  const Display = "block";
  const sidebarExpanded = true;

  // Fetch notification count
  useEffect(() => {
    async function fetchNotifCount() {
      try {
        const res = await fetch("/api/notifications/count");
        if (res.ok) {
          const data = await res.json();
          setNotifCount(data.count || 0);
        }
      } catch (error) {
        console.error("Failed to fetch notification count:", error);
      }
    }
    fetchNotifCount();
    
    // Refresh count every 30 seconds
    const interval = setInterval(fetchNotifCount, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch unread message count
  useEffect(() => {
    async function fetchMessageCount() {
      try {
        const res = await fetch("/api/chat/unread-count");
        if (res.ok) {
          const data = await res.json();
          setMessageCount(data.count || 0);
        }
      } catch (error) {
        console.error("Failed to fetch message count:", error);
      }
    }
    fetchMessageCount();
    
    // Refresh count every 15 seconds
    const interval = setInterval(fetchMessageCount, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/user/logout", { method: "POST" });
      const data = await response.json();
      if (data.success) {
        toast.success(data.message);
        router.push("/");
      } else toast.error(data.message);
    } catch { toast.error("Logout failed"); }
  };

  const handleOpenUser = () => { if (userCloseTimeout.current) clearTimeout(userCloseTimeout.current); setOpenUserMenu(true); };
  const handleCloseUser = () => { userCloseTimeout.current = setTimeout(() => setOpenUserMenu(false), 200); };

  return (
    <aside className="h-full w-[6vw] bg-white flex flex-col border border-[#dee1e6] shadow-md items-center py-4">
      <Link href="/" className="flex flex-col items-center gap-1 mb-6">
        <img src="/logo.png" alt="PinSpace logo" className="h-[40px] w-[40px] object-contain" />
      </Link>

      <nav className="flex-1 flex flex-col items-center w-full">
        {NAV_ITEMS.map((item) => <NavItemComponent key={item.id} item={item} isExpanded={sidebarExpanded} KeepActivation={false} />)}
        <p className="text-[#565d6d] text-[10px] font-semibold mt-4 w-full text-center">Insights</p>
        {INSIGHTS_ITEMS.map((item) => (
          <NavItemComponent 
            key={item.id} 
            item={item} 
            isExpanded={sidebarExpanded} 
            KeepActivation={false}
            notifCount={item.id === "notifications" ? notifCount : undefined}
            messageCount={item.id === "message" ? messageCount : undefined}
          />
        ))}

        <p className="text-[#565d6d] text-[10px] font-semibold mt-4 w-full text-center">Settings</p>
        <div className="relative w-full flex justify-center" onMouseEnter={() => setOpenSettings(true)} onMouseLeave={() => setOpenSettings(false)}>
          <NavItemComponent item={BOTTOM_NAV_ITEMS[0]} isExpanded={sidebarExpanded} KeepActivation={openSettings} />
          {openSettings && (
            <section className="absolute left-[100%] top-0 ml-2 z-30 rounded-xl shadow-md">
              <div className="flex flex-col w-[230px] bg-white rounded-xl shadow-md p-2">
                <Link href="/feed/settings/account/edit" className="flex items-center gap-2 p-2 hover:bg-[#ffe5e5] rounded-md">Edit Profile</Link>
                <Link href="/feed/settings/account-management" className="flex items-center gap-2 p-2 hover:bg-[#ffe5e5] rounded-md">Account Management</Link>
                <Link href="/feed/settings/2fa" className="flex items-center gap-2 p-2 hover:bg-[#ffe5e5] rounded-md">Two-Factor Authentication</Link>
                <Link href="/feed/settings/privacy-policy" className="flex items-center gap-2 p-2 hover:bg-[#ffe5e5] rounded-md">Privacy Policy</Link>
              </div>
            </section>
          )}
        </div>
      </nav>

		<div 
		className="relative flex flex-col items-center mt-4"
		onMouseEnter={() => { if (userCloseTimeout.current) clearTimeout(userCloseTimeout.current); setOpenUserMenu(true); }}
		onMouseLeave={() => { userCloseTimeout.current = setTimeout(() => setOpenUserMenu(false), 200); }}
		>
		<UserSide display={Display} onMouseEnter={() => {}} onMouseLeave={() => {}} />

		{openUserMenu && (
			<div className="absolute left-[200%] bottom-0 w-[150px] bg-white border border-[#dee1e6] rounded-md shadow-md z-30">
			<div className="flex items-center gap-2 p-3 border-b border-[#dee1e6]">
				<UserSide display="block" onMouseEnter={() => {}} onMouseLeave={() => {}} />
				<CloseIcon size={18} className="absolute top-1 right-1 hover:cursor-pointer" onClick={() => setOpenUserMenu(false)} />
			</div>
			<div className="flex flex-col">
				<div className="flex items-center gap-2 p-3 hover:bg-[#ffe5e5] cursor-pointer" onClick={handleLogout}>
				<LogoutIcon size={18} />
				<p className="text-sm font-semibold">Logout</p>
				</div>
			</div>
			</div>
		)}
		</div>
    </aside>
  );
};