"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus, Search, Trash2, Pencil, CheckCircle2, CircleDashed, Eye, MoreHorizontal, Check, X } from "lucide-react";
import { toast } from "sonner";
import { createTask, deleteTask, getTasks, setTaskCompletion, updateTask, updateTaskStatus } from "@/lib/api/tasks";
import { getCategories } from "@/lib/api/categories";
import type { Category, TaskFilters, TaskItem, TaskPriority, TaskStatus } from "@/types";
import { CategoryBadge, PriorityBadge, StatusBadge } from "@/components/shared/badges";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingPanel } from "@/components/shared/loading-panel";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { TaskDetailsDialog } from "@/components/tasks/task-details-dialog";
import { formatShortDate } from "@/lib/format";

const priorityOptions: TaskPriority[] = ["Low", "Medium", "High"];
const statusOptions: TaskStatus[] = ["Pending", "InProgress", "Completed", "Cancelled"];

const defaultFilters: TaskFilters = {
  searchTerm: "",
  status: "",
  priority: "",
  categoryId: "",
  timeFrame: "",
  sortBy: "dueDate",
  sortDirection: "asc",
  pageNumber: 1,
  pageSize: 12
};

export function TasksClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageInfo, setPageInfo] = useState({ pageNumber: 1, totalPages: 1, totalCount: 0 });
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [detailsTask, setDetailsTask] = useState<TaskItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TaskItem | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [editingCell, setEditingCell] = useState<{ taskId: string; field: "task" | "category" | "priority" | "status" | "due" } | null>(null);
  const [draftTask, setDraftTask] = useState<{ title: string; description: string; dueDate: string }>({
    title: "",
    description: "",
    dueDate: ""
  });
  const [actionMenuTaskId, setActionMenuTaskId] = useState<string | null>(null);

  const filters = useMemo<TaskFilters>(() => {
    return {
      searchTerm: searchParams.get("searchTerm") ?? "",
      status: (searchParams.get("status") as TaskStatus | "") ?? "",
      priority: (searchParams.get("priority") as TaskPriority | "") ?? "",
      categoryId: searchParams.get("categoryId") ?? "",
      timeFrame: (searchParams.get("timeFrame") as "Today" | "Week" | "Month" | "") ?? "",
      sortBy: (searchParams.get("sortBy") as TaskFilters["sortBy"]) ?? "dueDate",
      sortDirection: (searchParams.get("sortDirection") as "asc" | "desc") ?? "asc",
      isOverdue: searchParams.get("isOverdue") === "true",
      isCompleted:
        searchParams.get("isCompleted") === null
          ? ""
          : searchParams.get("isCompleted") === "true",
      pageNumber: Number(searchParams.get("pageNumber") ?? 1),
      pageSize: 12
    };
  }, [searchParams]);

  useEffect(() => {
    getCategories().then(setCategories).catch((error: Error) => toast.error(error.message));
  }, []);

  useEffect(() => {
    setSearchInput(filters.searchTerm ?? "");
  }, [filters.searchTerm]);

  useEffect(() => {
    setLoading(true);
    getTasks(filters)
      .then((result) => {
        setTasks(result.items);
        setPageInfo({
          pageNumber: result.pageNumber,
          totalPages: result.totalPages,
          totalCount: result.totalCount
        });
      })
      .catch((error: Error) => toast.error(error.message))
      .finally(() => setLoading(false));
  }, [filters]);

  const updateFilters = (partial: Partial<TaskFilters>) => {
    const next = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries({ ...filters, ...partial, pageNumber: partial.pageNumber ?? 1 })) {
      const shouldDelete =
        value === "" ||
        value === undefined ||
        (key === "isOverdue" && value === false);

      if (shouldDelete) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    }

    router.replace(`${pathname}?${next.toString()}`);
  };

  const handleQuickStatus = async (taskId: string, status: TaskStatus) => {
    try {
      await updateTaskStatus(taskId, status);
      toast.success("Task status updated.");
      const result = await getTasks(filters);
      setTasks(result.items);
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const refreshTasks = async () => {
    const result = await getTasks(filters);
    setTasks(result.items);
    setPageInfo({
      pageNumber: result.pageNumber,
      totalPages: result.totalPages,
      totalCount: result.totalCount
    });
  };

  const startInlineEdit = (task: TaskItem, field: "task" | "category" | "priority" | "status" | "due") => {
    setEditingCell({ taskId: task.id, field });
    setActionMenuTaskId(null);
    setDraftTask({
      title: task.title,
      description: task.description ?? "",
      dueDate: task.dueDate ? new Date(new Date(task.dueDate).getTime() - new Date(task.dueDate).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ""
    });
  };

  const saveInlineTaskEdit = async (task: TaskItem) => {
    try {
      await updateTask(task.id, {
        title: draftTask.title,
        description: draftTask.description || null,
        status: task.status,
        priority: task.priority,
        categoryId: task.categoryId,
        dueDate: draftTask.dueDate ? new Date(draftTask.dueDate).toISOString() : null
      });
      toast.success("Task updated.");
      setEditingCell(null);
      await refreshTasks();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const saveInlineField = async (
    task: TaskItem,
    changes: Partial<Pick<TaskItem, "categoryId" | "priority" | "status" | "dueDate">>
  ) => {
    try {
      await updateTask(task.id, {
        title: task.title,
        description: task.description ?? null,
        status: changes.status ?? task.status,
        priority: changes.priority ?? task.priority,
        categoryId: changes.categoryId ?? task.categoryId,
        dueDate: changes.dueDate === undefined ? task.dueDate ?? null : changes.dueDate
      });
      toast.success("Task updated.");
      setEditingCell(null);
      await refreshTasks();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 xl:grid-cols-[1.2fr_repeat(5,0.8fr)]">
          <label className="flex items-center gap-3 rounded-2xl border border-slate-200 px-4">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              className="h-12 w-full bg-transparent text-sm outline-none"
              value={searchInput}
              placeholder="Search tasks by title or description"
              onChange={(event) => {
                const value = event.target.value;
                setSearchInput(value);
                window.clearTimeout((window as Window & { taskflowSearch?: number }).taskflowSearch);
                (window as Window & { taskflowSearch?: number }).taskflowSearch = window.setTimeout(() => {
                  updateFilters({ searchTerm: value });
                }, 300);
              }}
            />
          </label>

          <select className="field" value={filters.status} onChange={(event) => updateFilters({ status: event.target.value as TaskStatus | "" })}>
            <option value="">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="InProgress">In progress</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <select className="field" value={filters.priority} onChange={(event) => updateFilters({ priority: event.target.value as TaskPriority | "" })}>
            <option value="">All priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          <select className="field" value={filters.categoryId} onChange={(event) => updateFilters({ categoryId: event.target.value })}>
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select className="field" value={filters.timeFrame} onChange={(event) => updateFilters({ timeFrame: event.target.value as TaskFilters["timeFrame"] })}>
            <option value="">Any time</option>
            <option value="Today">Today</option>
            <option value="Week">This week</option>
            <option value="Month">This month</option>
          </select>

          <select className="field" value={`${filters.sortBy}:${filters.sortDirection}`} onChange={(event) => {
            const [sortBy, sortDirection] = event.target.value.split(":") as [TaskFilters["sortBy"], "asc" | "desc"];
            updateFilters({ sortBy, sortDirection });
          }}>
            <option value="dueDate:asc">Due date</option>
            <option value="createdDate:desc">Newest</option>
            <option value="priority:desc">Priority</option>
            <option value="title:asc">Title</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button className={`rounded-full px-4 py-2 text-sm font-medium ${filters.isOverdue ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-600"}`} onClick={() => updateFilters({ isOverdue: !filters.isOverdue })}>
            Overdue
          </button>
          <button className={`rounded-full px-4 py-2 text-sm font-medium ${filters.isCompleted === true ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`} onClick={() => updateFilters({ isCompleted: filters.isCompleted === true ? "" : true })}>
            Completed
          </button>
          <button className={`rounded-full px-4 py-2 text-sm font-medium ${filters.isCompleted === false ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"}`} onClick={() => updateFilters({ isCompleted: filters.isCompleted === false ? "" : false })}>
            Active
          </button>
          <button className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600" onClick={() => router.replace(pathname)}>
            Reset filters
          </button>
          <button className="ml-auto inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white" onClick={() => {
            setEditingTask(null);
            setFormOpen(true);
          }}>
            <Plus className="h-4 w-4" />
            New Task
          </button>
        </div>
      </section>

      {loading ? (
        <LoadingPanel label="Loading tasks..." />
      ) : tasks.length === 0 ? (
        <EmptyState title="No tasks match these filters" description="Try widening the filters or create a new task." />
      ) : (
        <div className="space-y-4">
          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="hidden overflow-x-auto lg:block">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Task</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Priority</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Due</th>
                    <th className="px-5 py-4">Updated</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {tasks.map((task) => (
                    <tr key={task.id} className="align-top">
                      <td className="px-5 py-4">
                        <div className="min-w-72">
                          {editingCell?.taskId === task.id && editingCell.field === "task" ? (
                            <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                              <input
                                className="field h-10"
                                value={draftTask.title}
                                onChange={(event) => setDraftTask((current) => ({ ...current, title: event.target.value }))}
                                placeholder="Task title"
                              />
                              <textarea
                                className="field min-h-20 py-3"
                                value={draftTask.description}
                                onChange={(event) => setDraftTask((current) => ({ ...current, description: event.target.value }))}
                                placeholder="Task description"
                              />
                              <div className="flex gap-2">
                                <button className="inline-flex items-center gap-1 rounded-full bg-slate-950 px-3 py-1.5 text-xs font-medium text-white" onClick={() => saveInlineTaskEdit(task)}>
                                  <Check className="h-3.5 w-3.5" />
                                  Save
                                </button>
                                <button className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700" onClick={() => setEditingCell(null)}>
                                  <X className="h-3.5 w-3.5" />
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button className="block text-left" onClick={() => startInlineEdit(task, "task")}>
                              <p className="font-medium text-slate-950">{task.title}</p>
                              <p className="mt-1 line-clamp-2 text-sm text-slate-500">{task.description || "No description added."}</p>
                            </button>
                          )}
                          {task.isOverdue ? <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-rose-600">Overdue</p> : null}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        {editingCell?.taskId === task.id && editingCell.field === "category" ? (
                          <InlinePopover>
                            <button className="rounded-full ring-2 ring-slate-200 ring-offset-2 ring-offset-white">
                              <CategoryBadge name={task.categoryName} color={task.categoryColor} />
                            </button>
                            <div className="absolute left-0 top-full z-20 mt-2 min-w-48 space-y-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                              {categories.map((category) => (
                                <PopoverOption
                                  key={category.id}
                                  selected={category.id === task.categoryId}
                                  onClick={() => void saveInlineField(task, { categoryId: category.id })}
                                >
                                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: category.color }} />
                                  {category.name}
                                </PopoverOption>
                              ))}
                            </div>
                          </InlinePopover>
                        ) : (
                          <button className="rounded-full transition hover:scale-[1.02]" onClick={() => startInlineEdit(task, "category")}>
                            <CategoryBadge name={task.categoryName} color={task.categoryColor} />
                          </button>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        {editingCell?.taskId === task.id && editingCell.field === "priority" ? (
                          <InlinePopover>
                            <button className="rounded-full ring-2 ring-slate-200 ring-offset-2 ring-offset-white">
                              <PriorityBadge priority={task.priority} />
                            </button>
                            <div className="absolute left-0 top-full z-20 mt-2 min-w-36 space-y-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                              {priorityOptions.map((priority) => (
                                <PopoverOption
                                  key={priority}
                                  selected={priority === task.priority}
                                  onClick={() => void saveInlineField(task, { priority })}
                                >
                                  <span className="text-xs font-semibold">{priority}</span>
                                </PopoverOption>
                              ))}
                            </div>
                          </InlinePopover>
                        ) : (
                          <button className="rounded-full transition hover:scale-[1.02]" onClick={() => startInlineEdit(task, "priority")}>
                            <PriorityBadge priority={task.priority} />
                          </button>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        {editingCell?.taskId === task.id && editingCell.field === "status" ? (
                          <InlinePopover>
                            <button className="rounded-full ring-2 ring-slate-200 ring-offset-2 ring-offset-white">
                              <StatusBadge status={task.status} />
                            </button>
                            <div className="absolute left-0 top-full z-20 mt-2 min-w-40 space-y-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                              {statusOptions.map((status) => (
                                <PopoverOption
                                  key={status}
                                  selected={status === task.status}
                                  onClick={() => void saveInlineField(task, { status })}
                                >
                                  <span className="text-xs font-semibold">{status}</span>
                                </PopoverOption>
                              ))}
                            </div>
                          </InlinePopover>
                        ) : (
                          <button className="rounded-full transition hover:scale-[1.02]" onClick={() => startInlineEdit(task, "status")}>
                            <StatusBadge status={task.status} />
                          </button>
                        )}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {editingCell?.taskId === task.id && editingCell.field === "due" ? (
                          <input
                            autoFocus
                            className="field h-10 min-w-44"
                            type="datetime-local"
                            defaultValue={task.dueDate ? new Date(new Date(task.dueDate).getTime() - new Date(task.dueDate).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ""}
                            onBlur={(event) => {
                              const value = event.target.value;
                              void saveInlineField(task, { dueDate: value ? new Date(value).toISOString() : null });
                            }}
                          />
                        ) : (
                          <button className="text-left" onClick={() => startInlineEdit(task, "due")}>
                            {formatShortDate(task.dueDate)}
                          </button>
                        )}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">{formatShortDate(task.updatedAt)}</td>
                      <td className="px-5 py-4">
                        <div className="relative flex justify-end">
                          <button
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600"
                            onClick={() => setActionMenuTaskId((current) => (current === task.id ? null : task.id))}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>

                          {actionMenuTaskId === task.id ? (
                            <div className="absolute right-0 top-11 z-10 min-w-44 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                              <ActionMenuButton icon={<Eye className="h-4 w-4" />} label="Details" onClick={() => {
                                setDetailsTask(task);
                                setActionMenuTaskId(null);
                              }} />
                              <ActionMenuButton icon={<Pencil className="h-4 w-4" />} label="Full edit" onClick={() => {
                                setEditingTask(task);
                                setFormOpen(true);
                                setActionMenuTaskId(null);
                              }} />
                              <ActionMenuButton icon={<CircleDashed className="h-4 w-4" />} label={task.status === "InProgress" ? "Set pending" : "Start"} onClick={() => {
                                void handleQuickStatus(task.id, task.status === "InProgress" ? "Pending" : "InProgress");
                                setActionMenuTaskId(null);
                              }} />
                              <ActionMenuButton icon={<CheckCircle2 className="h-4 w-4" />} label={task.isCompleted ? "Reopen" : "Complete"} tone="success" onClick={async () => {
                                try {
                                  await setTaskCompletion(task.id, !task.isCompleted);
                                  toast.success(task.isCompleted ? "Task reopened." : "Task completed.");
                                  setActionMenuTaskId(null);
                                  await refreshTasks();
                                } catch (error) {
                                  toast.error((error as Error).message);
                                }
                              }} />
                              <ActionMenuButton icon={<Trash2 className="h-4 w-4" />} label="Delete" tone="danger" onClick={() => {
                                setDeleteTarget(task);
                                setActionMenuTaskId(null);
                              }} />
                            </div>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-200 lg:hidden">
              {tasks.map((task) => (
                <article key={task.id} className="p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-950">{task.title}</h3>
                    <StatusBadge status={task.status} />
                  </div>
                  <p className="mt-2 text-sm text-slate-500">{task.description || "No description added."}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <CategoryBadge name={task.categoryName} color={task.categoryColor} />
                    <PriorityBadge priority={task.priority} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-500">
                    <span>Due: {formatShortDate(task.dueDate)}</span>
                    <span>Updated: {formatShortDate(task.updatedAt)}</span>
                    {task.isOverdue ? <span className="font-medium text-rose-600">Overdue</span> : null}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm text-slate-700" onClick={() => setDetailsTask(task)}>
                      <Eye className="h-4 w-4" />
                      Details
                    </button>
                    <button className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm text-slate-700" onClick={() => {
                      setEditingTask(task);
                      setFormOpen(true);
                    }}>
                      <Pencil className="h-4 w-4" />
                      Edit
                    </button>
                    <button className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm text-slate-700" onClick={() => handleQuickStatus(task.id, task.status === "InProgress" ? "Pending" : "InProgress")}>
                      <CircleDashed className="h-4 w-4" />
                      {task.status === "InProgress" ? "Set pending" : "Start"}
                    </button>
                    <button className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700" onClick={async () => {
                      try {
                        await setTaskCompletion(task.id, !task.isCompleted);
                        toast.success(task.isCompleted ? "Task reopened." : "Task completed.");
                        await refreshTasks();
                      } catch (error) {
                        toast.error((error as Error).message);
                      }
                    }}>
                      <CheckCircle2 className="h-4 w-4" />
                      {task.isCompleted ? "Reopen" : "Complete"}
                    </button>
                    <button className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700" onClick={() => setDeleteTarget(task)}>
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <div className="flex items-center justify-between rounded-3xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
            <p className="text-sm text-slate-500">
              Showing {tasks.length} of {pageInfo.totalCount} tasks
            </p>
            <div className="flex items-center gap-2">
              <button className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 disabled:opacity-50" disabled={pageInfo.pageNumber <= 1} onClick={() => updateFilters({ pageNumber: pageInfo.pageNumber - 1 })}>
                Previous
              </button>
              <span className="px-3 text-sm text-slate-500">
                Page {pageInfo.pageNumber} / {Math.max(pageInfo.totalPages, 1)}
              </span>
              <button className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 disabled:opacity-50" disabled={pageInfo.pageNumber >= pageInfo.totalPages} onClick={() => updateFilters({ pageNumber: pageInfo.pageNumber + 1 })}>
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      <TaskFormDialog
        open={formOpen}
        task={editingTask}
        categories={categories}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
        onSubmit={async (values) => {
          try {
            if (editingTask) {
              await updateTask(editingTask.id, values);
              toast.success("Task updated.");
            } else {
              await createTask(values);
              toast.success("Task created.");
            }

            setFormOpen(false);
            setEditingTask(null);
            await refreshTasks();
          } catch (error) {
            toast.error((error as Error).message);
          }
        }}
      />

      <TaskDetailsDialog task={detailsTask} open={Boolean(detailsTask)} onClose={() => setDetailsTask(null)} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete task?"
        description="This action cannot be undone."
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;

          try {
            await deleteTask(deleteTarget.id);
            toast.success("Task deleted.");
            setDeleteTarget(null);
            await refreshTasks();
          } catch (error) {
            toast.error((error as Error).message);
          }
        }}
      />
    </div>
  );
}

function ActionMenuButton({
  icon,
  label,
  tone = "default",
  onClick
}: {
  icon: React.ReactNode;
  label: string;
  tone?: "default" | "success" | "danger";
  onClick: () => void;
}) {
  const toneClassName =
    tone === "success"
      ? "text-emerald-700 hover:bg-emerald-50"
      : tone === "danger"
        ? "text-rose-700 hover:bg-rose-50"
        : "text-slate-700 hover:bg-slate-100";

  return (
    <button
      className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm ${toneClassName}`}
      onClick={onClick}
    >
      {icon}
      {label}
    </button>
  );
}

function InlinePopover({
  children
}: {
  children: React.ReactNode;
}) {
  return <div className="relative inline-flex flex-col items-start gap-2">{children}</div>;
}

function PopoverOption({
  children,
  selected,
  onClick
}: {
  children: React.ReactNode;
  selected?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className={`flex w-full items-center gap-2 rounded-2xl px-3 py-2 text-left text-sm transition ${
        selected ? "bg-slate-100 text-slate-900" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
      }`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
