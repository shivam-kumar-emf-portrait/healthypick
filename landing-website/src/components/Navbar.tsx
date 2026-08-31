"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Download, Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "How It Works", href: "#how-it-works" },
    { name: "Features", href: "#features" },
    { name: "App Showcase", href: "#showcase" },
  ];

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled ? "glass border-b" : "bg-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-[34px] h-[34px] rounded-[10px] bg-brand-100 dark:bg-brand-900/30 border border-brand-200 dark:border-brand-800/50 flex items-center justify-center">
                <Leaf size={18} className="text-brand-600 dark:text-brand-400" />
              </div>
              <span className="font-bold text-xl tracking-tight text-brand-700 dark:text-brand-300">HealthyPick</span>
            </Link>
          </div>
          
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm font-medium hover:text-brand-600 transition-colors"
              >
                {link.name}
              </Link>
            ))}
            <a
              href="https://github.com/shivam-kumar-emf-portrait/healthypick/releases/latest/download/healthypick.apk"
              className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-full text-sm font-medium transition-colors shadow-lg shadow-brand-500/20"
            >
              <Download size={16} />
              Download App
            </a>
          </nav>

          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden glass border-t animate-in slide-in-from-top-2">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium hover:bg-black/5 dark:hover:bg-white/5"
              >
                {link.name}
              </Link>
            ))}
            <a
              href="https://github.com/shivam-kumar-emf-portrait/healthypick/releases/latest/download/healthypick.apk"
              className="mt-4 flex items-center justify-center gap-2 bg-brand-600 text-white px-4 py-3 rounded-xl text-base font-medium shadow-lg shadow-brand-500/20"
            >
              <Download size={20} />
              Download App
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
