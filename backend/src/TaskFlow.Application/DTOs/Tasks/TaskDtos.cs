using TaskFlow.Domain.Enums;
using TaskPriorityEnum = TaskFlow.Domain.Enums.TaskPriority;
using TaskStatusEnum = TaskFlow.Domain.Enums.TaskStatus;

namespace TaskFlow.Application.DTOs.Tasks;

public sealed record TaskDto(
    Guid Id,
    string Title,
    string? Description,
    TaskStatusEnum Status,
    TaskPriorityEnum Priority,
    Guid CategoryId,
    string CategoryName,
    string CategoryColor,
    DateTime? DueDate,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    bool IsCompleted,
    DateTime? CompletedAt,
    bool IsOverdue);

public sealed record CreateTaskRequest(
    string Title,
    string? Description,
    TaskStatusEnum Status,
    TaskPriorityEnum Priority,
    Guid CategoryId,
    DateTime? DueDate);

public sealed record UpdateTaskRequest(
    string Title,
    string? Description,
    TaskStatusEnum Status,
    TaskPriorityEnum Priority,
    Guid CategoryId,
    DateTime? DueDate);

public sealed record UpdateTaskStatusRequest(TaskStatusEnum Status);

public sealed record SetTaskCompletionRequest(bool IsCompleted);
