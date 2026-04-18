"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, CalendarDays, AlertTriangle, BarChart3 } from "lucide-react";
import { getDashboardSummary } from "@/lib/api/dashboard";
import { formatShortDate } from "@/lib/format";
import type { DashboardSummary, DashboardTask, SummarySlice } from "@/types";
import { CategoryBadge, PriorityBadge, StatusBadge } from "@/components/shared/badges";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingPanel } from "@/components/shared/loading-panel";

export function DashboardClient() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardSummary()
      .then(setSummary)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingPanel label="Loading your dashboard..." />;
  }

  if (!summary) {
    return <EmptyState title="Dashboard unavailable" description="The summary could not be loaded right now." />;
  }

  const cards = [
    { label: "Total tasks", value: summary.totalTasks, icon: BarChart3 },
    { label: "Completed", value: summary.completedTasks, icon: CheckCircle2 },
    { label: "In progress", value: summary.inProgressTasks, icon: Clock3 },
    { label: "Overdue", value: summary.overdueTasks, icon: AlertTriangle },
    { label: "Today", value: summary.todayCount, icon: CalendarDays }
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{card.label}</p>
                <Icon className="h-4 w-4 text-slate-400" />
              </div>
              <p className="mt-4 text-3xl font-semibold text-slate-950">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.45fr_0.55fr]">
        <div className="grid gap-6">
          <TaskBucket title="Today" tasks={summary.todayTasks} />
          <TaskBucket title="This week" tasks={summary.weekTasks} />
          <TaskBucket title="This month" tasks={summary.monthTasks} />
        </div>

        <div className="space-y-6">
          <BreakdownCard title="By status" items={summary.statusSummaries} />
          <BreakdownCard title="By category" items={summary.categorySummaries} />
        </div>
      </div>
    </div>
  );
}

function TaskBucket({ title, tasks }: { title: string; tasks: DashboardTask[] }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{tasks.length}</span>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
        {tasks.length === 0 ? (
          <p className="bg-slate-50 p-4 text-sm text-slate-500">Nothing scheduled here.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                <tr>
                  <th className="px-4 py-3">Task</th>
                  <th className="px-4 py-3">Due</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {tasks.map((task) => (
                  <tr key={task.id} className="align-top">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{task.title}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{formatShortDate(task.dueDate)}</td>
                    <td className="px-4 py-3">
                      <CategoryBadge name={task.category} color={task.categoryColor} />
                    </td>
                    <td className="px-4 py-3">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={task.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

function BreakdownCard({ title, items }: { title: string; items: SummarySlice[] }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-3">
              {item.color ? <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} /> : null}
              <span className="text-sm font-medium text-slate-700">{item.label}</span>
            </div>
            <span className="text-sm font-semibold text-slate-900">{item.count}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
