"use client";

import { useEffect, useState } from "react";
import { Palette, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createCategory, deleteCategory, getCategories, updateCategory } from "@/lib/api/categories";
import type { Category } from "@/types";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingPanel } from "@/components/shared/loading-panel";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { CategoryFormDialog } from "@/components/categories/category-form-dialog";

export function CategoriesClient() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const loadCategories = async () => {
    setLoading(true);

    try {
      setCategories(await getCategories());
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  if (loading) {
    return <LoadingPanel label="Loading categories..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white" onClick={() => {
          setEditingCategory(null);
          setFormOpen(true);
        }}>
          <Plus className="h-4 w-4" />
          New Category
        </button>
      </div>

      {categories.length === 0 ? (
        <EmptyState title="No categories yet" description="Create one to start organizing your task buckets." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <article key={category.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: `${category.color}20` }}>
                    <Palette className="h-5 w-5" style={{ color: category.color }} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-950">{category.name}</h3>
                    <p className="text-sm text-slate-500">{category.taskCount} task(s)</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: category.color }} />
                  <span className="text-sm text-slate-600">{category.color}</span>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm text-slate-700" onClick={() => {
                  setEditingCategory(category);
                  setFormOpen(true);
                }}>
                  <Pencil className="h-4 w-4" />
                  Edit
                </button>
                <button className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700" onClick={() => setDeleteTarget(category)}>
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <CategoryFormDialog
        open={formOpen}
        category={editingCategory}
        onClose={() => {
          setFormOpen(false);
          setEditingCategory(null);
        }}
        onSubmit={async (values) => {
          try {
            if (editingCategory) {
              await updateCategory(editingCategory.id, values);
              toast.success("Category updated.");
            } else {
              await createCategory(values);
              toast.success("Category created.");
            }

            setFormOpen(false);
            setEditingCategory(null);
            await loadCategories();
          } catch (error) {
            toast.error((error as Error).message);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete category?"
        description="Categories with tasks cannot be deleted until those tasks are moved or removed."
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;

          try {
            await deleteCategory(deleteTarget.id);
            toast.success("Category deleted.");
            setDeleteTarget(null);
            await loadCategories();
          } catch (error) {
            toast.error((error as Error).message);
          }
        }}
      />
    </div>
  );
}
