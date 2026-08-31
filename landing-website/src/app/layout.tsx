import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "HealthyPick — Discover Better. Eat Smarter.",
  description: "HealthyPick helps you discover healthier packaged foods, understand what you're eating, explore nutrition information, and make smarter choices.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.className} antialiased min-h-screen flex flex-col`}>
        <Navbar />
        <main className="flex-1 overflow-x-hidden pt-16">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
