export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  errors: string[];
};

export type PagedResult<T> = {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export type TaskStatus = "Pending" | "InProgress" | "Completed" | "Cancelled";
export type TaskPriority = "Low" | "Medium" | "High";

export type Category = {
  id: string;
  name: string;
  color: string;
  createdAt: string;
  taskCount: number;
};

export type TaskItem = {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  dueDate?: string | null;
  createdAt: string;
  updatedAt: string;
  isCompleted: boolean;
  completedAt?: string | null;
  isOverdue: boolean;
};

export type DashboardSummary = {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  todayCount: number;
  weekCount: number;
  monthCount: number;
  categorySummaries: SummarySlice[];
  statusSummaries: SummarySlice[];
  todayTasks: DashboardTask[];
  weekTasks: DashboardTask[];
  monthTasks: DashboardTask[];
};

export type SummarySlice = {
  label: string;
  count: number;
  color?: string | null;
};

export type DashboardTask = {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: string;
  categoryColor: string;
  dueDate?: string | null;
  isCompleted: boolean;
};

export type TaskFilters = {
  searchTerm?: string;
  status?: TaskStatus | "";
  priority?: TaskPriority | "";
  categoryId?: string;
  timeFrame?: "Today" | "Week" | "Month" | "";
  isOverdue?: boolean;
  isCompleted?: boolean | "";
  sortBy?: "dueDate" | "createdDate" | "priority" | "title";
  sortDirection?: "asc" | "desc";
  pageNumber?: number;
  pageSize?: number;
};
