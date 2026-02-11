import Link from 'next/link'

export default function FrontendLayout({ children }: { children: React.ReactNode })
{
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex items-center justify-between">
        <div><h1>logo</h1></div>
        <div className="flex flex-1 bg-gray-200"><h1>search bar</h1></div>
        <div><h1>profile</h1></div>
      </div>
      
      <div className="flex flex-1">
        <div className="flex flex-col justify-between w-64 bg-gray-50 border-r p-4">
          <div className="flex flex-col gap-4">
            <Link href="/feed" className="hover:text-blue-500">Home</Link>
            <div>Boards</div>
            <Link href="/create" className="hover:text-blue-500">Create</Link>
            <div>Notifications</div>
            <Link href="/chat" className="hover:text-blue-500">Message</Link>
          </div>
          <div>Settings & Support</div>
        </div>

        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );  
}