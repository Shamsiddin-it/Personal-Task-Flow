using Microsoft.EntityFrameworkCore;
using TaskFlow.Domain.Entities;
using TaskPriorityEnum = TaskFlow.Domain.Enums.TaskPriority;
using TaskStatusEnum = TaskFlow.Domain.Enums.TaskStatus;

namespace TaskFlow.Infrastructure.Data.Seed;

internal static class SeedDataExtensions
{
    public static void ApplySeedData(this ModelBuilder modelBuilder)
    {
        var now = new DateTime(2026, 4, 18, 9, 0, 0, DateTimeKind.Utc);

        var workId = Guid.Parse("6f2bb7e6-2bd2-49dc-8e9d-289a8a467501");
        var studyId = Guid.Parse("a43c35ee-8898-44a3-8f0e-80de5a9ef502");
        var personalId = Guid.Parse("6ad90613-c2e3-4d28-8bf3-915e68d4de03");
        var healthId = Guid.Parse("89c51478-57d1-4e54-8740-4cbb840ca104");
        var financeId = Guid.Parse("1bb8e2dd-c21f-47f4-8429-54d085ce5305");
        var otherId = Guid.Parse("f7bb8127-e893-4670-8528-2a093b4f6d06");

        modelBuilder.Entity<Category>().HasData(
            new Category { Id = workId, Name = "Work", Color = "#3B82F6", CreatedAt = now },
            new Category { Id = studyId, Name = "Study", Color = "#8B5CF6", CreatedAt = now },
            new Category { Id = personalId, Name = "Personal", Color = "#10B981", CreatedAt = now },
            new Category { Id = healthId, Name = "Health", Color = "#EF4444", CreatedAt = now },
            new Category { Id = financeId, Name = "Finance", Color = "#F59E0B", CreatedAt = now },
            new Category { Id = otherId, Name = "Other", Color = "#64748B", CreatedAt = now });

        modelBuilder.Entity<TaskItem>().HasData(
            new TaskItem
            {
                Id = Guid.Parse("ece4eb75-f64d-4b17-a18e-7cf195f18101"),
                Title = "Plan next sprint priorities",
                Description = "Review backlog and define the top three goals for the next sprint.",
                Status = TaskStatusEnum.InProgress,
                Priority = TaskPriorityEnum.High,
                CategoryId = workId,
                DueDate = now.AddHours(8),
                CreatedAt = now.AddDays(-2),
                UpdatedAt = now.AddDays(-1),
                IsCompleted = false
            },
            new TaskItem
            {
                Id = Guid.Parse("46e31513-5622-4dd6-a960-a01e88b42102"),
                Title = "Finish EF Core revision notes",
                Description = "Summarize migrations, indexing, and repository patterns.",
                Status = TaskStatusEnum.Pending,
                Priority = TaskPriorityEnum.Medium,
                CategoryId = studyId,
                DueDate = now.AddDays(2),
                CreatedAt = now.AddDays(-3),
                UpdatedAt = now.AddDays(-2),
                IsCompleted = false
            },
            new TaskItem
            {
                Id = Guid.Parse("d0336bf8-d1c1-445b-97bf-6a77cdd18203"),
                Title = "Book annual health checkup",
                Description = "Confirm available appointment slots for next month.",
                Status = TaskStatusEnum.Pending,
                Priority = TaskPriorityEnum.Medium,
                CategoryId = healthId,
                DueDate = now.AddDays(5),
                CreatedAt = now.AddDays(-1),
                UpdatedAt = now.AddDays(-1),
                IsCompleted = false
            },
            new TaskItem
            {
                Id = Guid.Parse("23b04b07-4c04-43a5-b86a-dc8ff31b3d04"),
                Title = "Pay electricity bill",
                Description = "Use online banking before the penalty date.",
                Status = TaskStatusEnum.Completed,
                Priority = TaskPriorityEnum.High,
                CategoryId = financeId,
                DueDate = now.AddDays(-1),
                CreatedAt = now.AddDays(-5),
                UpdatedAt = now.AddDays(-1),
                IsCompleted = true,
                CompletedAt = now.AddDays(-1)
            },
            new TaskItem
            {
                Id = Guid.Parse("44c5b279-c0a4-4d1a-b2a4-c121ed438a05"),
                Title = "Clean up desk and inbox",
                Description = "Archive loose notes and sort the physical workspace.",
                Status = TaskStatusEnum.Pending,
                Priority = TaskPriorityEnum.Low,
                CategoryId = personalId,
                DueDate = now.AddDays(-2),
                CreatedAt = now.AddDays(-4),
                UpdatedAt = now.AddDays(-3),
                IsCompleted = false
            });
    }
}
