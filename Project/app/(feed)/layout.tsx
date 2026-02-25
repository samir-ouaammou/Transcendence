import Link from 'next/link'
import { TopBar } from './components/topBar';
import { Sidebar } from './components/Sidebar';


export default function FrontendLayout({ children }: { children: React.ReactNode })
{
  return (
      <div className="flex flex-col min-h-screen">
    
        <div className="flex items-center justify-between">
          <TopBar/>
        </div>

        <div className="flex flex-1">
          <div className='hidden sm:block'>
            <Sidebar />
          </div>

        <main className="flex-1 p-6">
          {children}
        </main>
      
        </div>
    </div>
  );  
}