import Navbar from '@/components/layout/Navbar';
import AiChatbot from '@/components/chat/AiChatbot';

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      
      <footer className="bg-white border-t py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500">
          <p>&copy; {new Date().getFullYear()} HealthyPick. All rights reserved.</p>
        </div>
      </footer>

      <AiChatbot />
    </div>
  );
}
