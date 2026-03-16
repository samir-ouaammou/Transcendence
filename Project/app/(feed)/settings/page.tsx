

                              // hadshi li kan hna ri hawalto l Project/app/(feed)/components/Sidebar.tsx
                                  

// "use client";
// import Link from "next/link";
// import axios from "axios";
// import { toast } from "react-toastify";
// import { useRouter } from "next/navigation";

// export const handleLogout = async () => {
//     const router = useRouter();
//     try {
//       const response = await axios.post("/api/user/logout");
//       if (response.data.success) {
//         toast.success(response.data.message);
//         router.push("/login");
//       } else {
//         toast.error(response.data.message);
//       }
//     } catch (error: any) {
//       toast.error(error?.response?.data?.message ?? "Logout account failed");
//     }
// };


// export default function SettingsPage() {

//   return (
//     <section className="w-[18%] absolute bottom-[44%] left-[16%] rounded-xl shadow-lg/30">
//       <div className="flex flex-col h-[180px] max-w-md w-full rounded-xl shadow-md/30 border bg-white">

//         <div className="flex flex-col gap-1 mt-2 m-2 rounded-md">
//           <Link
//             href="/settings/account/edit"
//             className=" pt-2 pl-4 h-[50px] hover:bg-[#ffe5e5] transition font-semibold text-black rounded-md">
//             Edit Profile
//           </Link>

//           <Link
//             href="/settings/account-management"
//             className=" pt-2 pl-4 h-[50px] hover:bg-[#ffe5e5] transition font-semibold text-black rounded-md"
//           >
//             Account Management
//           </Link>

//           <Link
//             href="/settings/privacy-policy"
//             className=" pt-2 pl-4 h-[50px] hover:bg-[#ffe5e5] transition font-semibold text-black  rounded-md">
//             Privacy Policy
//           </Link>

//         </div>
//       </div>
//     </section>
//   );
// }
