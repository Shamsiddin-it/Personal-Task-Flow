"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ListTodo, Shapes } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tasks", label: "Tasks", icon: ListTodo },
  { href: "/categories", label: "Categories", icon: Shapes }
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-72 flex-col border-r border-slate-200 bg-white/90 px-6 py-8 backdrop-blur xl:flex">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">TaskFlow</p>
        <h1 className="mt-3 text-2xl font-semibold text-slate-900">Your calm control center for daily work.</h1>
      </div>

      <nav className="mt-10 flex flex-col gap-2">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
                active ? "bg-slate-900 text-white shadow-lg" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-3xl bg-linear-to-br from-sky-50 to-cyan-50 p-5">
        <p className="text-sm font-semibold text-slate-900">Focused planning</p>
        <p className="mt-2 text-sm text-slate-600">
          Keep today, this week, and this month visible without opening a bloated workspace.
        </p>
      </div>
    </aside>
  );
}
