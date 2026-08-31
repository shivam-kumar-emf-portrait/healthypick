import React from "react";
import Link from "next/link";
import { Leaf } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-[34px] h-[34px] rounded-[10px] bg-brand-100 dark:bg-brand-900/30 border border-brand-200 dark:border-brand-800/50 flex items-center justify-center">
                <Leaf size={18} className="text-brand-600 dark:text-brand-400" />
              </div>
              <span className="font-bold text-xl tracking-tight text-brand-700 dark:text-brand-300">HealthyPick</span>
            </Link>
            <p className="text-slate-500 dark:text-slate-400 max-w-sm">
              Helping you discover healthier packaged foods, understand what you're eating, and make smarter choices every day.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Product</h3>
            <ul className="space-y-3">
              <li><Link href="#features" className="text-slate-500 hover:text-brand-600 dark:hover:text-brand-500">Features</Link></li>
              <li><Link href="#how-it-works" className="text-slate-500 hover:text-brand-600 dark:hover:text-brand-500">How It Works</Link></li>
              <li><Link href="#showcase" className="text-slate-500 hover:text-brand-600 dark:hover:text-brand-500">App Showcase</Link></li>
              <li>
                <a href="https://github.com/shivam-kumar-emf-portrait/healthypick/releases/latest/download/healthypick.apk" className="text-slate-500 hover:text-brand-600 dark:hover:text-brand-500 font-medium">
                  Download APK
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Legal</h3>
            <ul className="space-y-3">
              <li><Link href="#" className="text-slate-500 hover:text-brand-600 dark:hover:text-brand-500">Privacy Policy</Link></li>
              <li><Link href="#" className="text-slate-500 hover:text-brand-600 dark:hover:text-brand-500">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            © {new Date().getFullYear()} HealthyPick. All rights reserved.
          </p>
          <div className="text-slate-500 text-sm">
            Designed for healthypick.food
          </div>
        </div>
      </div>
    </footer>
  );
}
