"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Category } from "@/types";

const categorySchema = z.object({
  name: z.string().min(1, "Name is required.").max(50, "Name must be 50 characters or fewer."),
  color: z.string().regex(/^#([A-Fa-f0-9]{6})$/, "Use a valid hex color.")
});

type CategoryFormValues = z.infer<typeof categorySchema>;

export function CategoryFormDialog({
  open,
  category,
  onClose,
  onSubmit
}: {
  open: boolean;
  category?: Category | null;
  onClose: () => void;
  onSubmit: (values: CategoryFormValues) => Promise<void>;
}) {
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      color: "#3B82F6"
    }
  });

  useEffect(() => {
    if (!open) return;

    form.reset({
      name: category?.name ?? "",
      color: category?.color ?? "#3B82F6"
    });
  }, [open, category, form]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-semibold text-slate-950">{category ? "Edit category" : "Create category"}</h3>
            <p className="mt-1 text-sm text-slate-500">Keep your task organization clean and visual.</p>
          </div>
          <button className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-600" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="mt-6 grid gap-4" onSubmit={form.handleSubmit(onSubmit)}>
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Name
            <input className="field" {...form.register("name")} placeholder="Work" />
            {form.formState.errors.name ? <span className="text-xs text-rose-600">{form.formState.errors.name.message}</span> : null}
          </label>

          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Color
            <div className="flex items-center gap-3">
              <input className="h-12 w-16 rounded-2xl border border-slate-200 bg-white p-1" type="color" {...form.register("color")} />
              <input className="field" {...form.register("color")} />
            </div>
            {form.formState.errors.color ? <span className="text-xs text-rose-600">{form.formState.errors.color.message}</span> : null}
          </label>

          <div className="flex justify-end gap-3">
            <button type="button" className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white">
              {category ? "Save changes" : "Create category"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
