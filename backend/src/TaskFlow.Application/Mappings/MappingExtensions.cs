using TaskFlow.Application.DTOs.Categories;
using TaskFlow.Application.DTOs.Dashboard;
using TaskFlow.Application.DTOs.Tasks;
using TaskFlow.Domain.Entities;
using TaskStatusEnum = TaskFlow.Domain.Enums.TaskStatus;

namespace TaskFlow.Application.Mappings;

public static class MappingExtensions
{
    public static CategoryDto ToDto(this Category category) =>
        new(
            category.Id,
            category.Name,
            category.Color,
            category.CreatedAt,
            category.Tasks.Count);

    public static TaskDto ToDto(this TaskItem task) =>
        new(
            task.Id,
            task.Title,
            task.Description,
            task.Status,
            task.Priority,
            task.CategoryId,
            task.Category?.Name ?? string.Empty,
            task.Category?.Color ?? "#64748B",
            task.DueDate,
            task.CreatedAt,
            task.UpdatedAt,
            task.IsCompleted,
            task.CompletedAt,
            task.DueDate.HasValue && task.DueDate.Value < DateTime.UtcNow && !task.IsCompleted);

    public static DashboardTaskDto ToDashboardTaskDto(this TaskItem task) =>
        new(
            task.Id,
            task.Title,
            task.Status.ToString(),
            task.Priority.ToString(),
            task.Category?.Name ?? string.Empty,
            task.Category?.Color ?? "#64748B",
            task.DueDate,
            task.IsCompleted);

    public static void ApplyCompletionState(this TaskItem task, bool isCompleted)
    {
        task.IsCompleted = isCompleted;
        task.CompletedAt = isCompleted ? DateTime.UtcNow : null;
        task.Status = isCompleted ? TaskStatusEnum.Completed : TaskStatusEnum.Pending;
    }
}
