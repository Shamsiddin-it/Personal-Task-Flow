namespace TaskFlow.Application.DTOs.Dashboard;

public sealed record DashboardSummaryDto(
    int TotalTasks,
    int CompletedTasks,
    int PendingTasks,
    int InProgressTasks,
    int OverdueTasks,
    int TodayCount,
    int WeekCount,
    int MonthCount,
    IReadOnlyCollection<SummarySliceDto> CategorySummaries,
    IReadOnlyCollection<SummarySliceDto> StatusSummaries,
    IReadOnlyCollection<DashboardTaskDto> TodayTasks,
    IReadOnlyCollection<DashboardTaskDto> WeekTasks,
    IReadOnlyCollection<DashboardTaskDto> MonthTasks);

public sealed record SummarySliceDto(
    string Label,
    int Count,
    string? Color = null);

public sealed record DashboardTaskDto(
    Guid Id,
    string Title,
    string Status,
    string Priority,
    string Category,
    string CategoryColor,
    DateTime? DueDate,
    bool IsCompleted);
