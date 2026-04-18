import { apiRequest } from "@/lib/api/client";
import type { PagedResult, TaskFilters, TaskItem, TaskPriority, TaskStatus } from "@/types";

export type TaskPayload = {
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  categoryId: string;
  dueDate?: string | null;
};

export async function getTasks(filters: TaskFilters) {
  const query: Record<string, string | number | boolean | undefined> = {
    searchTerm: filters.searchTerm,
    status: filters.status || undefined,
    priority: filters.priority || undefined,
    categoryId: filters.categoryId || undefined,
    timeFrame: filters.timeFrame || undefined,
    isOverdue: filters.isOverdue || undefined,
    isCompleted: typeof filters.isCompleted === "boolean" ? filters.isCompleted : undefined,
    sortBy: filters.sortBy ?? "dueDate",
    sortDirection: filters.sortDirection ?? "asc",
    pageNumber: filters.pageNumber ?? 1,
    pageSize: filters.pageSize ?? 12
  };

  return apiRequest<PagedResult<TaskItem>>("/tasks", { query });
}

export async function getTask(id: string) {
  return apiRequest<TaskItem>(`/tasks/${id}`);
}

export async function createTask(payload: TaskPayload) {
  return apiRequest<TaskItem>("/tasks", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function updateTask(id: string, payload: TaskPayload) {
  return apiRequest<TaskItem>(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload)
  });
}

export async function updateTaskStatus(id: string, status: TaskStatus) {
  return apiRequest<TaskItem>(`/tasks/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status })
  });
}

export async function setTaskCompletion(id: string, isCompleted: boolean) {
  return apiRequest<TaskItem>(`/tasks/${id}/complete`, {
    method: "PATCH",
    body: JSON.stringify({ isCompleted })
  });
}

export async function deleteTask(id: string) {
  return apiRequest<void>(`/tasks/${id}`, {
    method: "DELETE"
  });
}
