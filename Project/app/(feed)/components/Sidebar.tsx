'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { IconType } from 'react-icons';
import { CiHome as Home } from 'react-icons/ci';
import { MdOutlineDashboard as BoardIcon } from 'react-icons/md';
import { RiImageAddLine as CreateIcon } from 'react-icons/ri';
import { FaRegBell as NotifIcon } from 'react-icons/fa6';
import { FiMessageSquare as MessageSquare } from 'react-icons/fi';
import { CiSettings as Settings } from 'react-icons/ci';

interface NavItem {
  id: string;
  label: string;
  icon: IconType;
  path: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home, path: '/' },
  { id: 'myboards', label: 'My Boards', icon: BoardIcon, path: '/my_boards' },
  { id: 'profile', label: 'Profile', icon: BoardIcon, path: '/profile/me' },
  { id: 'create', label: 'Create', icon: CreateIcon, path: '/create' },
  { id: 'notifications', label: 'Notifications', icon: NotifIcon, path: '/notifications' },
  { id: 'message', label: 'Message', icon: MessageSquare, path: '/message' },
];

const BOTTOM_NAV_ITEMS: NavItem[] = [
  { id: 'settings', label: 'Settings & Support', icon: Settings, path: '/settings' },
];

const NavItemComponent = ({ item }: { item: NavItem }) =>
  {
  const pathname = usePathname();
  const isActive = pathname === item.path;
  const Icon = item.icon;

  return (
<Link
  href={item.path}
  className={`
    flex items-center gap-3
    !px-[4px] !py-3
    !ml-4
    !mr-4
    rounded-lg
    transition-colors text-sm
    ${isActive
      ? 'bg-white text-rose-600 font-medium'
      : ' text-gray-700 hover:bg-white'}
  `}
>

      <Icon size={20}/>
      <span>{item.label}</span>
    </Link>
  );
};

export const Sidebar = () => {
  return (
    <aside className="fixed left-0 top-0 h-[calc(100vh-60px)] w-64 bg-gray-100 mt-14 bg-gray-100 flex flex-col pl-3">
      <nav className="flex-1 space-y-1 !mt-6 " aria-label="Main navigation">
        {NAV_ITEMS.map((item) => (
          <NavItemComponent key={item.id} item={item} />
        ))}
      </nav>

      <nav className="mt-auto space-y-0.5" aria-label="Secondary navigation">
        {BOTTOM_NAV_ITEMS.map((item) => (
          <NavItemComponent key={item.id} item={item} />
        ))}
      </nav>
    </aside>
  );
};