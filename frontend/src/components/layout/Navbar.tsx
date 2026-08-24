'use client';
import Link from 'next/link';
import { Search, ShoppingBag, User, MessageSquareText } from 'lucide-react';
import { motion } from 'framer-motion';

import { useChatStore } from '@/components/chat/AiChatbot';

export default function Navbar() {
  const { openChat } = useChatStore();

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed w-full z-50 top-0 transition-all duration-300 bg-white/70 backdrop-blur-xl border-b border-white/20 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          <Link href="/" className="flex items-center gap-3 group">
            <div className="bg-gradient-to-br from-emerald-400 to-teal-600 p-2.5 rounded-2xl shadow-lg shadow-emerald-500/30 group-hover:scale-105 transition-transform">
              <ShoppingBag className="h-6 w-6 text-white" />
            </div>
            <span className="font-extrabold text-2xl bg-clip-text text-transparent bg-gradient-to-r from-emerald-950 to-teal-800 tracking-tight">
              HealthyPick
            </span>
          </Link>

          <div className="flex-1 max-w-2xl mx-12 hidden md:block">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
              </div>
              <input
                type="text"
                className="block w-full pl-12 pr-4 py-3 border-2 border-gray-100 rounded-2xl leading-5 bg-gray-50/50 placeholder-gray-400 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 sm:text-sm transition-all duration-300"
                placeholder="Search for healthy snacks, drinks, and more..."
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/categories" className="text-gray-600 hover:text-emerald-600 font-semibold transition-colors">
              Categories
            </Link>
            
            <button 
              onClick={openChat}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-5 py-2.5 rounded-full font-semibold shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:-translate-y-0.5 transition-all">
              <MessageSquareText size={18} />
              <span>Ask AI</span>
            </button>

            <Link href="/login" className="bg-gray-100 p-2.5 rounded-full text-gray-600 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
              <User size={22} />
            </Link>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
