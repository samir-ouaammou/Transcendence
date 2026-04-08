"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Bell,
  Settings,
  MessageSquare,
  ImagePlus,
  LayoutDashboard,
  Menu,
  X,
} from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { IoMdClose as CloseIcon } from "react-icons/io";
import { IoLogOutOutline as LogoutIcon } from "react-icons/io5";
import { User, NavItem, UserSideProps } from "@/lib/types";
import { toast } from "react-toastify";
import useSocket from "@/lib/socket";

const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", icon: Home, path: "/feed" },
  {
    id: "boards",
    label: "Boards",
    icon: LayoutDashboard,
    path: "/feed/my_boards",
  },
  { id: "create", label: "Create", icon: ImagePlus, path: "/feed/create" },
];

const INSIGHTS_ITEMS: NavItem[] = [
  {
    id: "notifications",
    label: "Notifications",
    icon: Bell,
    path: "/feed/notifications",
  },
  {
    id: "message",
    label: "Message",
    icon: MessageSquare,
    path: "/feed/message",
  },
];

const BOTTOM_NAV_ITEMS: NavItem[] = [
  { id: "settings", label: "Settings & Support", icon: Settings, path: "" },
];

const NavItemComponent = ({
  item,
  isExpanded,
  KeepActivation,
  notifCount,
  messageCount,
  showLabel,
}: {
  item: NavItem;
  isExpanded: boolean;
  KeepActivation: boolean | null;
  notifCount?: number;
  messageCount?: number;
  showLabel?: boolean;
}) => {
  const pathname = usePathname();
  const isActive = pathname === item.path;
  const Icon = item.icon;

  if (showLabel) {
    return (
      <div className="relative group flex w-full my-1 justify-start">
        <Link
          href={item.path}
          className={`flex items-center gap-3 p-2 rounded-lg transition-colors w-full
            ${isActive || KeepActivation ? "bg-[#ffe5e5] text-red-500 font-medium" : "text-gray-700 hover:bg-[#ffe5e5]"}`}
        >
          <Icon size={20} className="flex-shrink-0" />
          <span className="text-sm font-medium">{item.label}</span>

          {item.label === "Notifications" &&
            notifCount !== undefined &&
            notifCount > 0 && (
              <span className="ml-auto min-w-[18px] h-4 px-1.5 flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-medium">
                {notifCount > 99 ? "99+" : notifCount}
              </span>
            )}

          {item.label === "Message" &&
            messageCount !== undefined &&
            messageCount > 0 && (
              <span className="ml-auto min-w-[18px] h-4 px-1.5 flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-medium">
                {messageCount > 99 ? "99+" : messageCount}
              </span>
            )}
        </Link>
      </div>
    );
  }

  return (
    <div className="relative flex justify-center w-full my-1">
      <Link
        href={item.path}
        className={`flex items-center gap-2 p-2 rounded-lg transition-colors
          ${isActive || KeepActivation ? "bg-[#ffe5e5] text-red-500 font-medium" : "text-gray-700 hover:bg-[#ffe5e5]"}`}
      >
        <Icon size={20} className="peer" />

        <span className="absolute left-full ml-2 whitespace-nowrap opacity-0 peer-hover:opacity-100 transition-opacity text-xs font-medium bg-black text-white border border-black rounded px-2 py-1 z-50 pointer-events-none">
          {item.label}
        </span>

        {item.label === "Notifications" &&
          notifCount !== undefined &&
          notifCount > 0 && (
            <span className="absolute top-0 right-[10%] min-w-[18px] h-4 px-1.5 flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-medium">
              {notifCount > 99 ? "99+" : notifCount}
            </span>
          )}

        {item.label === "Message" &&
          messageCount !== undefined &&
          messageCount > 0 && (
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
        userState: currentuser.isOnline,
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
    <div
      className="flex flex-col items-center gap-1"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="relative">
        <img
          src={user.userImage}
          alt="image"
          className="w-[35px] h-[35px] rounded-full hover:cursor-pointer"
          onClick={() => router.push("/feed/profile/me")}
        />
        <span
          className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${user.userState ? "bg-green-500" : "bg-gray-400"}`}
        />
      </div>
      <span className="text-xs font-semibold" style={{ display }}>
        {user.userName}
      </span>
    </div>
  );
}

export const MobileBurgerButton = ({
  onClick,
  isOpen,
}: {
  onClick: () => void;
  isOpen: boolean;
}) => {
  return (
    <button
      onClick={onClick}
      className="p-2 rounded-lg bg-white border border-gray-300 shadow-sm hover:bg-[#ffe5e5] transition-colors"
      aria-label={isOpen ? "Close menu" : "Open menu"}
    >
      {isOpen ? <X size={24} /> : <Menu size={24} />}
    </button>
  );
};

export const MobileSidebar = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const [openUserMenu, setOpenUserMenu] = useState(false);
  const [openSettings, setOpenSettings] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const [messageCount, setMessageCount] = useState(0);
  const [currentUserId, setCurrentUserId] = useState<string | undefined>();
  const router = useRouter();
  const pathname = usePathname();
  const prevPathname = useRef(pathname);

  useEffect(() => {
    if (prevPathname.current !== pathname) {
      onClose();
      prevPathname.current = pathname;
    }
  }, [pathname, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const user = await res.json();
          setCurrentUserId(user?.id);
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
      }
    }
    fetchUser();
  }, []);

  const socket = useSocket(currentUserId);

  useEffect(() => {
    if (pathname === "/feed/notifications") {
      setNotifCount(0);
    }
  }, [pathname]);

  useEffect(() => {
    async function fetchNotifCount() {
      if (pathname === "/feed/notifications") {
        setNotifCount(0);
        return;
      }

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
  }, [pathname]);

  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = (...args: any[]) => {
      console.log("Mobile sidebar received notification:", args);
      if (pathname !== "/feed/notifications") {
        setNotifCount((prev) => prev + 1);
      }
    };

    socket.on("addLikeNotification", handleNewNotification);
    socket.on("addcommentNotification", handleNewNotification);
    socket.on("FriendRequestNotification", handleNewNotification);
    socket.on("NewFriendNotification", handleNewNotification);
    socket.on("followNotification", handleNewNotification);
    socket.on("unfollowNotification", handleNewNotification);

    const handleReconnect = () => {
      if (pathname !== "/feed/notifications") {
        fetch("/api/notifications/count")
          .then((res) => res.json())
          .then((data) => setNotifCount(data.count || 0))
          .catch(console.error);
      }
    };
    socket.on("connect", handleReconnect);

    return () => {
      socket.off("addLikeNotification", handleNewNotification);
      socket.off("addcommentNotification", handleNewNotification);
      socket.off("FriendRequestNotification", handleNewNotification);
      socket.off("NewFriendNotification", handleNewNotification);
      socket.off("followNotification", handleNewNotification);
      socket.off("unfollowNotification", handleNewNotification);
      socket.off("connect", handleReconnect);
    };
  }, [socket, pathname]);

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
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (data: any) => {
      if (
        data.senderId !== currentUserId &&
        !pathname.startsWith("/feed/message/")
      ) {
        setMessageCount((prev) => prev + 1);
      }
    };

    socket.on("sidebarMessage", handleNewMessage);

    return () => {
      socket.off("sidebarMessage", handleNewMessage);
    };
  }, [socket, currentUserId, pathname]);

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/user/logout", { method: "POST" });
      const data = await response.json();
      if (data.success) {
        toast.success(data.message);
        router.push("/");
      } else toast.error(data.message);
    } catch {
      toast.error("Logout failed");
    }
  };

  return (
    <>
      {}
      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white z-50 shadow-xl transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {}
        <div className="flex justify-end p-4">
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#ffe5e5] rounded-lg"
          >
            <X size={24} />
          </button>
        </div>

        {}
        <Link href="/" className="flex items-center gap-3 px-4 mb-6">
          <img
            src="/logo.png"
            alt="PinSpace logo"
            className="h-10 w-10 object-contain"
          />
          <span className="font-bold text-xl">PinSpace</span>
        </Link>

        {}
        <nav className="flex flex-col px-4 overflow-y-auto pb-24">
          {NAV_ITEMS.map((item) => (
            <NavItemComponent
              key={item.id}
              item={item}
              isExpanded={true}
              KeepActivation={false}
              showLabel={true}
            />
          ))}

          <p className="text-gray-600 text-xs font-semibold mt-6 mb-2 px-2">
            Insights
          </p>
          {INSIGHTS_ITEMS.map((item) => (
            <NavItemComponent
              key={item.id}
              item={item}
              isExpanded={true}
              KeepActivation={false}
              notifCount={item.id === "notifications" ? notifCount : undefined}
              messageCount={item.id === "message" ? messageCount : undefined}
              showLabel={true}
            />
          ))}

          <p className="text-gray-600 text-xs font-semibold mt-6 mb-2 px-2">
            Settings
          </p>
          <div
            onClick={() => setOpenSettings(!openSettings)}
            className={`flex items-center gap-3 p-2 rounded-lg transition-colors cursor-pointer w-full
              ${openSettings ? "bg-[#ffe5e5] text-red-500 font-medium" : "text-gray-700 hover:bg-[#ffe5e5]"}`}
          >
            <Settings size={20} className="flex-shrink-0" />
            <span className="text-sm font-medium">Settings</span>
          </div>

          {openSettings && (
            <div className="flex flex-col ml-6 mt-2 border-l-2 border-gray-200 pl-4">
              <Link
                href="/feed/settings/account/edit"
                onClick={() => setOpenSettings(false)}
                className="py-2 text-sm hover:text-red-600 transition-colors"
              >
                Edit Profile
              </Link>
              <Link
                href="/feed/settings/account-management"
                onClick={() => setOpenSettings(false)}
                className="py-2 text-sm hover:text-red-600 transition-colors"
              >
                Account Management
              </Link>
              <Link
                href="/feed/settings/2fa"
                onClick={() => setOpenSettings(false)}
                className="py-2 text-sm hover:text-red-600 transition-colors"
              >
                Two-Factor Auth
              </Link>
              <Link
                href="/feed/settings/privacy-policy"
                onClick={() => setOpenSettings(false)}
                className="py-2 text-sm hover:text-red-600 transition-colors"
              >
                Privacy Policy
              </Link>
            </div>
          )}
        </nav>

        {}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white">
          <div className="flex items-center gap-3">
            <UserSide
              display="none"
              onMouseEnter={() => {}}
              onMouseLeave={() => {}}
            />
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 ml-auto p-2 hover:bg-[#ffe5e5] rounded-lg transition-colors"
            >
              <LogoutIcon size={20} />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export const Sidebar = () => {
  const [openUserMenu, setOpenUserMenu] = useState(false);
  const [openSettings, setOpenSettings] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const [messageCount, setMessageCount] = useState(0);
  const [currentUserId, setCurrentUserId] = useState<string | undefined>();
  const userCloseTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const Display = "block";
  const sidebarExpanded = true;

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const user = await res.json();
          setCurrentUserId(user?.id);
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
      }
    }
    fetchUser();
  }, []);

  const socket = useSocket(currentUserId);

  useEffect(() => {
    console.log(
      "[Sidebar] Socket state:",
      socket ? "connected" : "null",
      "User ID:",
      currentUserId,
    );
    if (socket) {
      console.log(
        "[Sidebar] Socket connected:",
        socket.connected,
        "Socket ID:",
        socket.id,
      );
    }
  }, [socket, currentUserId]);

  useEffect(() => {
    if (pathname === "/feed/notifications") {
      setNotifCount(0);
    }
  }, [pathname]);

  useEffect(() => {
    async function fetchNotifCount() {
      if (pathname === "/feed/notifications") {
        setNotifCount(0);
        return;
      }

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

    const interval = setInterval(fetchNotifCount, 30000);
    return () => clearInterval(interval);
  }, [pathname]);

  useEffect(() => {
    if (!socket) {
      console.log("[Sidebar] No socket available, skipping event listeners");
      return;
    }

    console.log(
      "[Sidebar] Setting up notification event listeners. Socket connected:",
      socket.connected,
    );

    const handleNewNotification = (...args: any[]) => {
      console.log("[Sidebar] NOTIFICATION EVENT RECEIVED:", args);

      if (pathname !== "/feed/notifications") {
        setNotifCount((prev) => prev + 1);
      }
    };

    socket.on("addLikeNotification", handleNewNotification);
    socket.on("addcommentNotification", handleNewNotification);
    socket.on("FriendRequestNotification", handleNewNotification);
    socket.on("NewFriendNotification", handleNewNotification);
    socket.on("followNotification", handleNewNotification);
    socket.on("unfollowNotification", handleNewNotification);

    const handleReconnect = () => {
      console.log(
        "[Sidebar] Socket reconnected, refreshing notification count",
      );
      if (pathname !== "/feed/notifications") {
        fetch("/api/notifications/count")
          .then((res) => res.json())
          .then((data) => setNotifCount(data.count || 0))
          .catch(console.error);
      }
    };
    socket.on("connect", handleReconnect);

    console.log("[Sidebar] Event listeners attached successfully");

    return () => {
      console.log("[Sidebar] Cleaning up event listeners");
      socket.off("addLikeNotification", handleNewNotification);
      socket.off("addcommentNotification", handleNewNotification);
      socket.off("FriendRequestNotification", handleNewNotification);
      socket.off("NewFriendNotification", handleNewNotification);
      socket.off("followNotification", handleNewNotification);
      socket.off("unfollowNotification", handleNewNotification);
      socket.off("connect", handleReconnect);
    };
  }, [socket, pathname]);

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

    const interval = setInterval(fetchMessageCount, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (data: any) => {
      if (
        data.senderId !== currentUserId &&
        !pathname.startsWith("/feed/message/")
      ) {
        setMessageCount((prev) => prev + 1);
      }
    };

    socket.on("sidebarMessage", handleNewMessage);

    return () => {
      socket.off("sidebarMessage", handleNewMessage);
    };
  }, [socket, currentUserId, pathname]);

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/user/logout", { method: "POST" });
      const data = await response.json();
      if (data.success) {
        toast.success(data.message);
        router.push("/");
      } else toast.error(data.message);
    } catch {
      toast.error("Logout failed");
    }
  };

  return (
    <div className="w-[96px] shrink-0">
      <aside className="fixed left-0 top-0 h-screen w-[96px] min-w-[96px] max-w-[96px] bg-white flex flex-col border border-gray-300 shadow-md items-center py-4 z-20">
        <Link href="/" className="flex flex-col items-center gap-1 mb-6">
          <img
            src="/logo.png"
            alt="PinSpace logo"
            className="h-[40px] w-[40px] object-contain"
          />
        </Link>

        <nav className="flex-1 flex flex-col items-center w-full">
          {NAV_ITEMS.map((item) => (
            <NavItemComponent
              key={item.id}
              item={item}
              isExpanded={sidebarExpanded}
              KeepActivation={false}
            />
          ))}
          <p className="text-gray-600 text-[10px] font-semibold mt-4 w-full text-center">
            Insights
          </p>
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

          <p className="text-gray-600 text-[10px] font-semibold mt-4 w-full text-center">
            Settings
          </p>
          <div
            className="relative w-full flex justify-center"
            onClick={() => setOpenSettings(!openSettings)}
          >
            <NavItemComponent
              item={BOTTOM_NAV_ITEMS[0]}
              isExpanded={sidebarExpanded}
              KeepActivation={openSettings}
            />
            {openSettings && (
              <section
                className="absolute left-[100%] top-0 ml-2 z-30 rounded-xl shadow-md"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex flex-col w-[230px] bg-white rounded-xl shadow-md p-2">
                  <Link
                    href="/feed/settings/account/edit"
                    onClick={() => setOpenSettings(false)}
                    className="flex items-center gap-2 p-2 hover:bg-[#ffe5e5] rounded-md"
                  >
                    Edit Profile
                  </Link>
                  <Link
                    href="/feed/settings/account-management"
                    onClick={() => setOpenSettings(false)}
                    className="flex items-center gap-2 p-2 hover:bg-[#ffe5e5] rounded-md"
                  >
                    Account Management
                  </Link>
                  <Link
                    href="/feed/settings/2fa"
                    onClick={() => setOpenSettings(false)}
                    className="flex items-center gap-2 p-2 hover:bg-[#ffe5e5] rounded-md"
                  >
                    Two-Factor Authentication
                  </Link>
                  <Link
                    href="/feed/settings/privacy-policy"
                    onClick={() => setOpenSettings(false)}
                    className="flex items-center gap-2 p-2 hover:bg-[#ffe5e5] rounded-md"
                  >
                    Privacy Policy
                  </Link>
                </div>
              </section>
            )}
          </div>
        </nav>

        <div
          className="relative flex flex-col items-center mt-4"
          onMouseEnter={() => {
            if (userCloseTimeout.current)
              clearTimeout(userCloseTimeout.current);
            setOpenUserMenu(true);
          }}
          onMouseLeave={() => {
            userCloseTimeout.current = setTimeout(
              () => setOpenUserMenu(false),
              200,
            );
          }}
        >
          <UserSide
            display={Display}
            onMouseEnter={() => {}}
            onMouseLeave={() => {}}
          />

          {openUserMenu && (
            <div className="absolute left-[200%] bottom-0 w-[150px] bg-white border border-gray-300 rounded-md shadow-md z-30">
              <div className="flex items-center gap-2 p-3 border-b border-gray-300">
                <UserSide
                  display="block"
                  onMouseEnter={() => {}}
                  onMouseLeave={() => {}}
                />
                <CloseIcon
                  size={18}
                  className="absolute top-1 right-1 hover:cursor-pointer"
                  onClick={() => setOpenUserMenu(false)}
                />
              </div>
              <div className="flex flex-col">
                <div
                  className="flex items-center gap-2 p-3 hover:bg-[#ffe5e5] cursor-pointer"
                  onClick={handleLogout}
                >
                  <LogoutIcon size={18} />
                  <p className="text-sm font-semibold">Logout</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
