import { apiRequest } from "@/lib/api/client";
import type { Category } from "@/types";

export type CategoryPayload = {
  name: string;
  color: string;
};

export async function getCategories() {
  return apiRequest<Category[]>("/categories");
}

export async function createCategory(payload: CategoryPayload) {
  return apiRequest<Category>("/categories", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function updateCategory(id: string, payload: CategoryPayload) {
  return apiRequest<Category>(`/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload)
  });
}

export async function deleteCategory(id: string) {
  return apiRequest<void>(`/categories/${id}`, {
    method: "DELETE"
  });
}
