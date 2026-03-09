import Link from "next/link";

export default function SettingsPage() {
  return (
    <section className="w-full h-full p-5 bg-gray-100 rounded-md flex flex-col gap-10">
      <div className="flex flex-col gap-8">
        <Link
          className="w-1/1 text-center py-2 px-4 text-white font-bold rounded-md bg-[#de3b40] hover:bg-[#f93d43] cursor-pointer"
          href={"/settings/account/edit"}
        >
          Edit Profile
        </Link>

        <Link
          className="w-1/1 text-center py-2 px-4 text-white font-bold rounded-md bg-[#de3b40] hover:bg-[#f93d43] cursor-pointer"
          href={"/settings/account-management"}
        >
          Account management
        </Link>
      </div>
    </section>
  );
}
