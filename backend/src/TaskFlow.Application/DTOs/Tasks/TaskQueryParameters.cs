using TaskFlow.Domain.Enums;
using TaskPriorityEnum = TaskFlow.Domain.Enums.TaskPriority;
using TaskStatusEnum = TaskFlow.Domain.Enums.TaskStatus;

namespace TaskFlow.Application.DTOs.Tasks;

public sealed class TaskQueryParameters
{
    private const int MaxPageSize = 100;
    private int _pageSize = 12;

    public string? SearchTerm { get; init; }
    public TaskStatusEnum? Status { get; init; }
    public TaskPriorityEnum? Priority { get; init; }
    public Guid? CategoryId { get; init; }
    public bool? IsCompleted { get; init; }
    public bool? IsOverdue { get; init; }
    public DateOnly? Day { get; init; }
    public TimeFrame? TimeFrame { get; init; }
    public string SortBy { get; init; } = "dueDate";
    public string SortDirection { get; init; } = "asc";
    public int PageNumber { get; init; } = 1;

    public int PageSize
    {
        get => _pageSize;
        init => _pageSize = value > MaxPageSize ? MaxPageSize : Math.Max(value, 1);
    }
}

public enum TimeFrame
{
    Today = 1,
    Week = 2,
    Month = 3
}
