import type { Metadata } from "next";
import { Toaster } from "sonner";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "TaskFlow",
  description: "Personal task management dashboard"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-[var(--app-bg)] text-slate-900 antialiased">
        <div className="min-h-screen xl:flex">
          <Sidebar />
          <main className="flex-1">
            <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
              <MobileNav />
              {children}
            </div>
          </main>
        </div>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
