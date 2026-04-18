"use client";

import { cn } from "@/lib/utils";
import type { TaskPriority, TaskStatus } from "@/types";

const statusClasses: Record<TaskStatus, string> = {
  Pending: "bg-amber-100 text-amber-800",
  InProgress: "bg-sky-100 text-sky-800",
  Completed: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-slate-200 text-slate-700"
};

const priorityClasses: Record<TaskPriority, string> = {
  Low: "bg-slate-100 text-slate-700",
  Medium: "bg-orange-100 text-orange-700",
  High: "bg-rose-100 text-rose-700"
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", statusClasses[status])}>{status}</span>;
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", priorityClasses[priority])}>{priority}</span>;
}

export function CategoryBadge({ name, color }: { name: string; color: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
      {name}
    </span>
  );
}
