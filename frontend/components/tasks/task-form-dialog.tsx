"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toLocalDateTimeInput } from "@/lib/format";
import type { Category, TaskItem, TaskPriority, TaskStatus } from "@/types";

const taskSchema = z.object({
  title: z.string().min(1, "Title is required.").max(140, "Title must be 140 characters or fewer."),
  description: z.string().max(2000, "Description is too long.").optional().or(z.literal("")),
  status: z.enum(["Pending", "InProgress", "Completed", "Cancelled"]),
  priority: z.enum(["Low", "Medium", "High"]),
  categoryId: z.string().min(1, "Category is required."),
  dueDate: z.string().optional().or(z.literal(""))
});

type TaskFormValues = z.infer<typeof taskSchema>;

type TaskFormDialogProps = {
  open: boolean;
  task?: TaskItem | null;
  categories: Category[];
  onClose: () => void;
  onSubmit: (values: {
    title: string;
    description?: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    categoryId: string;
    dueDate?: string | null;
  }) => Promise<void>;
};

const defaultValues: TaskFormValues = {
  title: "",
  description: "",
  status: "Pending",
  priority: "Medium",
  categoryId: "",
  dueDate: ""
};

export function TaskFormDialog({ open, task, categories, onClose, onSubmit }: TaskFormDialogProps) {
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues
  });

  useEffect(() => {
    if (!open) return;

    form.reset(
      task
        ? {
            title: task.title,
            description: task.description ?? "",
            status: task.status,
            priority: task.priority,
            categoryId: task.categoryId,
            dueDate: toLocalDateTimeInput(task.dueDate)
          }
        : {
            ...defaultValues,
            categoryId: categories[0]?.id ?? ""
          }
    );
  }, [open, task, categories, form]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <div className="w-full max-w-2xl rounded-[2rem] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-slate-950">{task ? "Edit task" : "Create task"}</h3>
            <p className="mt-1 text-sm text-slate-500">Capture the essentials and keep momentum high.</p>
          </div>
          <button className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-600" onClick={onClose}>
            Close
          </button>
        </div>

        <form
          className="mt-6 grid gap-4"
          onSubmit={form.handleSubmit(async (values) => {
            await onSubmit({
              title: values.title,
              description: values.description || null,
              status: values.status,
              priority: values.priority,
              categoryId: values.categoryId,
              dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : null
            });
          })}
        >
          <Field label="Title" error={form.formState.errors.title?.message}>
            <input className="field" {...form.register("title")} placeholder="Ship dashboard summary cards" />
          </Field>

          <Field label="Description" error={form.formState.errors.description?.message}>
            <textarea className="field min-h-28" {...form.register("description")} placeholder="Add any useful context, notes, or constraints." />
          </Field>

          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Status">
              <select className="field" {...form.register("status")}>
                <option value="Pending">Pending</option>
                <option value="InProgress">In progress</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </Field>

            <Field label="Priority">
              <select className="field" {...form.register("priority")}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </Field>

            <Field label="Category" error={form.formState.errors.categoryId?.message}>
              <select className="field" {...form.register("categoryId")}>
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Due date">
            <input className="field" type="datetime-local" {...form.register("dueDate")} />
          </Field>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="rounded-full bg-slate-950 px-5 py-2 text-sm font-medium text-white">
              {task ? "Save changes" : "Create task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  children
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-2 text-sm font-medium text-slate-700">
      {label}
      {children}
      {error ? <span className="text-xs font-normal text-rose-600">{error}</span> : null}
    </label>
  );
}
