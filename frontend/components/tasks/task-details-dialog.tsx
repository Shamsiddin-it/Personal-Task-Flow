"use client";

import type { TaskItem } from "@/types";
import { CategoryBadge, PriorityBadge, StatusBadge } from "@/components/shared/badges";
import { formatDateTime } from "@/lib/format";

export function TaskDetailsDialog({
  task,
  open,
  onClose
}: {
  task: TaskItem | null;
  open: boolean;
  onClose: () => void;
}) {
  if (!open || !task) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <div className="w-full max-w-2xl rounded-[2rem] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-slate-950">{task.title}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
              <CategoryBadge name={task.categoryName} color={task.categoryColor} />
            </div>
          </div>
          <button className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-600" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Info label="Description" value={task.description || "No description"} />
          <Info label="Due date" value={formatDateTime(task.dueDate)} />
          <Info label="Created" value={formatDateTime(task.createdAt)} />
          <Info label="Updated" value={formatDateTime(task.updatedAt)} />
          <Info label="Completed" value={task.completedAt ? formatDateTime(task.completedAt) : "Not completed"} />
          <Info label="Overdue" value={task.isOverdue ? "Yes" : "No"} />
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{label}</p>
      <p className="mt-2 text-sm text-slate-700">{value}</p>
    </div>
  );
}
