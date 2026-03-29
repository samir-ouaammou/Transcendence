'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Bell, Settings, MessageSquare, ImagePlus, LayoutDashboard } from "lucide-react";
import {useEffect, useRef, useState} from "react";
import { IoChevronBack  as LeftChevron} from "react-icons/io5";
import { IoChevronForward as RightChevron} from "react-icons/io5";
import { IoMdClose as CloseIcon} from "react-icons/io";
import { User , NavItem , UserSideProps }from "@/lib/types"
import { useRouter } from "next/navigation";
import { IoLogOutOutline as LogoutIcon} from "react-icons/io5";
import { MdOutlineDashboard as BoardIcon } from 'react-icons/md';



const NAV_ITEMS: NavItem[] = [
	{ id: 'home', label: 'Home', icon: Home, path: '/'  },
	{ id: 'boards', label: 'Boards', icon: LayoutDashboard, path: '/boards' },
	{ id: 'create', label: 'Create', icon: ImagePlus, path: '/create' },
];

const Insights_Item: NavItem[] = [
  { id: 'notifications', label: 'Notifications', icon: Bell, path: '/notifications' },
  { id: 'message', label: 'Message', icon: MessageSquare, path: '/message' },
];

const BOTTOM_NAV_ITEMS: NavItem[] = [
  { id: 'settings', label: 'Settings & Support', icon: Settings, path: '' },
];

const NavItemComponent = ({ item, display, KeepActivation }: { item: NavItem ; display:string; KeepActivation:boolean| null }) =>
{

	const pathname = usePathname();
	const isActive = pathname === item.path;
	const Icon = item.icon;
	const [IconSize, setIconSize] = useState(20);
	const [padding, setPadding] = useState("px-[4px]");
	const [unreadMessage, setUnreadMessage] = useState<string>("1");
	const [unreadNotif, setUnreadNotif] = useState<string>("1");

	useEffect(() =>
	{
		if (display === "none")
		{
			setIconSize(25);
			setPadding("px-[8px]");
		}
		else
		{
			setIconSize(20);
			setPadding("px-[8px]");
		}
	},[display]);


	useEffect(() => {
		console.log("IconSize :", IconSize);
	}, [IconSize]);

	return (
		<Link
		href={item.path}
		className={` flex items-center gap-3 ${padding} py-3 ml-4 mr-4 rounded-lg transition-colors text-sm
		${isActive || KeepActivation
		? 'bg-[#ffe5e5] text-rose-600 font-medium'
		: ' text-gray-700 hover:bg-[#ffe5e5]'} `} >
		<Icon size={IconSize}/>
		<span style={{display}}>{item.label}</span>

		{item.label== "Message" && unreadMessage != "0" && <span className={display === "block" ? "!ml-auto min-w-[20px] h-5 px-1.5 flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-medium "
																			 						: " absolute left-[3%] top-[38.5%] !ml-auto min-w-[18px] h-4 px-1.5 flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-medium" }>
			{unreadMessage}
        </span>}
		{item.label== "Notifications" && unreadNotif != "0" && <span className={display === "block" ? "!ml-auto min-w-[20px] h-5 px-1.5 flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-medium "
																			 						: " absolute left-[3%] top-[33%] !ml-auto min-w-[18px] h-4 px-1.5 flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-medium" }>
			{unreadNotif}
        </span>}

		</Link>
	);
};

function GetUser()
{
	const [user, setUser] = useState<User|null>(null);
	
	useEffect(()=>
	{
			async function getUser()
			{
				const res = await fetch(`/api/auth/me`);
				const currentuser = await res.json();		
				
				setUser({
					userName:currentuser.username ,
					userImage:currentuser.image,
					userEmail:currentuser.email,
					userState:currentuser.isOnline
				})
			}
			getUser();
		},[])
	return (user)
}


function UserSide({ display, onMouseEnter, onMouseLeave }: UserSideProps)
{
	const user = GetUser()
	const router = useRouter();

	if (!user)
		return null;
	return (
		<div className="flex flex-row gap-2" onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
			<div className="relative">
				<img src={user.userImage} alt="image" className="w-[35px] h-[35px] rounded-full hover:cursor-pointer"
						onClick={()=> router.push("/profile/me")}/>
				<span
				className={`absolute bottom-5.5 -right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${
					user.userState ? "bg-green-500" : "bg-gray-400"
				}`} />
			</div>
			<div className={`flex flex-col w-[50%] h-[70%]`}
				style={{display}}
			>
				<h4 className="text-[14px] font-bold ">{user.userName}</h4>
				<p className="text-[12px] font-normal text-[#565d6d]">{user.userEmail}</p>
			</div>
		</div>
	)
}

import { toast } from "react-toastify";
// import { useRouter } from "next/navigation";
import axios from "axios";


export const Sidebar = () => {

	const [open, setOpen]= useState(false);
	const [params, setParams]= useState(false);

	const [Display, setDisplay] = useState<string>("block");
	const [sideBarSize, setSideBarSize] = useState<string>("17vw");
	const [collapsed, setCollapsed] = useState(false);
	const [logoWidth, setLogoWidth] = useState("42px")
	const [left, setLeft] = useState<string>("84%");
	const [leftMargin, setLeftMargin] = useState("ml-[23px]");
	const paramsCloseTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
	const userCloseTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

	function collapseSidebar() {
		setCollapsed(true);
	}

	function expandSidebar() {
		setCollapsed(false);
	}

	function handleParamsEnter() {
		if (paramsCloseTimeout.current) {
			clearTimeout(paramsCloseTimeout.current);
			paramsCloseTimeout.current = null;
		}
		setParams(true);
	}

	function handleParamsLeave() {
		paramsCloseTimeout.current = setTimeout(() => {
			setParams(false);
		}, 180);
	}

	function handleOpenUser()
	{
		if (userCloseTimeout.current) {
			clearTimeout(userCloseTimeout.current);
			userCloseTimeout.current = null;
		}
		setOpen(true);
	}

	function handleCloseUser()
	{
		userCloseTimeout.current = setTimeout(() => {
			setOpen(false);
		}, 180);
	}


	useEffect(() => {
		if (collapsed)
		{
			setDisplay("none");
			setSideBarSize("5vw");
			setLeft("52%");
			setLogoWidth("40px");
			setLeftMargin("ml-[15px]");	
		} else
		{
			setDisplay("block");
			setSideBarSize("17vw");
			setLeft("84%");
			setLogoWidth("42px");	
			setLeftMargin("ml-[23px]");	
		}
	}, [collapsed]);

	useEffect(() => {
		return () => {
			if (paramsCloseTimeout.current) {
				clearTimeout(paramsCloseTimeout.current);
			}
			if (userCloseTimeout.current) {
				clearTimeout(userCloseTimeout.current);
			}
		};
	}, []);

	const secondRouter = useRouter();
	const handleLogout = async () => {
		
		try {
		const response = await axios.post("/api/user/logout");
		if (response.data.success) {
			toast.success(response.data.message);
			secondRouter.push("/login");
		} else {
			toast.error(response.data.message);
		}
		} catch (error: any) {
		toast.error(error?.response?.data?.message ?? "Logout account failed");
		}
	};


	return (

			<aside style={{ width: sideBarSize }} className={`h-[100%] bg-white flex flex-col border border-[#dee1e6] shadow-md `}>

				{/* Header */}
				<div className={`w-full items-center flex flex-row mt-[5px] relative ml-8`}>

					<Link href="/" className="hidden sm:flex flex-row gap-4">
						<img src="/logo.png" alt="Transcendence logo"
							className="object-contain h-[55px]" 
							style={{ width: logoWidth }} />

						<p className={`w-[120px] font-semibold text-[#e53e4f] text-[23px]  mt-[10px]`}
						style={{display:`${Display}`}} >
							PinSpace
						</p>
					</Link>

					{!collapsed ? (
						<LeftChevron
							size={25}
							className={`border rounded-full border-[#dee1e6] w-[28px] h-[28px] p-[4px] mt-[5px] absolute hover:cursor-pointer bg-white shadow-sm`}
							style={{left: left}}
							onClick ={collapseSidebar}
						/>
					) : (
						<div
							className={`border rounded-full border-[#dee1e6] w-[28px] h-[28px] p-[4px] mt-[5px] absolute hover:cursor-pointer bg-white shadow-sm`}
							style    = {{left: left}}
							onClick  ={expandSidebar}
						>
							<RightChevron />
						</div>
					)}

				</div>

				{/* Elements {home......} */}
				<nav className={`flex-1 ml-4 space-y-1 mt-6 ${leftMargin}`} aria-label="Main navigation">
					{NAV_ITEMS.map((item) => (
						<NavItemComponent key={item.id} item={item} display={Display} KeepActivation={false} />
					))}
					<p className={`text-[#565d6d] text-[12px] mt-[25px] ${leftMargin} font-semibold text-xs !mt-8 ${Display}`}> Insights</p>
					{Insights_Item.map((item) => (
						<NavItemComponent key={item.id} item={item} display={Display} KeepActivation={false}/>
					))}


					<p className={`text-[#565d6d] text-[12px] mt-[25px] ${leftMargin} font-semibold text-xs !mt-8 ${Display}`}> Settings </p>
					<div className="relative" onMouseEnter={handleParamsEnter} onMouseLeave={handleParamsLeave}>
						{BOTTOM_NAV_ITEMS.map((item) => (
							<div key={item.id}>
								<NavItemComponent item={item} display={Display} KeepActivation={params} />
							</div>
						))}

						{params &&
						(
							<section className="absolute left-[100%] -top-16 ml-2 z-30 rounded-xl shadow-md">
								<div className="flex flex-col h-[230px] w-[250px] rounded-xl shadow-md opacity-[90%] bg-white">

								<div className="flex flex-col gap-1 mt-2 m-2 rounded-md">
								<Link
									href="/settings/account/edit"
									className=" pt-2 pl-4 h-[50px] hover:bg-[#ffe5e5] transition font-semibold text-black rounded-md">
									Edit Profile
								</Link>

								<Link
									href="/settings/account-management"
									className=" pt-2 pl-4 h-[50px] hover:bg-[#ffe5e5] transition font-semibold text-black rounded-md"
								>
									Account Management
								</Link>

								<Link
									href="/settings/2fa"
									className=" pt-2 pl-4 h-[50px] hover:bg-[#ffe5e5] transition font-semibold text-black rounded-md"
								>
									Two-Factor Authentication
								</Link>

								<Link
									href="/settings/privacy-policy"
									className=" pt-2 pl-4 h-[50px] hover:bg-[#ffe5e5] transition font-semibold text-black  rounded-md">
									Privacy Policy
								</Link>

								</div>
							</div>
							</section>
						)}
					</div>
				</nav>
				
				{/* Last side {User Side} */}
				<div className={`flex flex-row h-[75px] w-[78%] gap-2 pt-[16px] pl-[20px] border border-[#dee1e6] rounded-lg shadow-xl/15 mb-8 ${leftMargin} relative`}>
					<UserSide display={Display} onMouseEnter={handleOpenUser} onMouseLeave={handleCloseUser} />
					<RightChevron	color="#565d6d" 
							className={`hover:cursor-pointer absolute bottom-[35%] left-[90%]`} 
							style={{display:`${Display}`}}
							onMouseEnter={handleOpenUser}
							onMouseLeave={handleCloseUser} />

					{open && (
						<div className={`absolute left-[122%] bottom-[3.5%] w-[230px] bg-white border border-[#dee1e6] rounded-md shadow-md z-30 shadow-xl/15
											transform transition-all duration-300 ease-in-out`}
							onMouseEnter={handleOpenUser}
							onMouseLeave={handleCloseUser}>

							<div className="flex items-center gap-2 p-3 border-b border-[#dee1e6] max-h-[65px]">
								<UserSide display={"Block"}/>
								<CloseIcon size={18} className=" absolute top-[1%] right-[1%] hover:cursor-pointer "
											onClick={() => setOpen(false)}/>
							</div>

							<div className="flex items-center gap-2 p-3 hover:bg-[#ffe5e5] hover:cursor-pointer" onClick={handleLogout}>
								<LogoutIcon size={18} />
								<p className="text-sm font-semibold">Logout</p>
							</div>

						</div>
					)}
				</div>
			</aside>
	);
};