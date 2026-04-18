using TaskFlow.Application.DTOs.Dashboard;
using TaskFlow.Application.Interfaces.Repositories;
using TaskFlow.Application.Interfaces.Services;
using TaskFlow.Application.Mappings;
using TaskStatusEnum = TaskFlow.Domain.Enums.TaskStatus;

namespace TaskFlow.Application.Services;

public sealed class DashboardService : IDashboardService
{
    private readonly ITaskRepository _taskRepository;

    public DashboardService(ITaskRepository taskRepository)
    {
        _taskRepository = taskRepository;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync(CancellationToken cancellationToken)
    {
        var now = DateTime.UtcNow;
        var startOfToday = now.Date;
        var endOfToday = startOfToday.AddDays(1);
        var startOfWeek = startOfToday.AddDays(-(int)(startOfToday.DayOfWeek == DayOfWeek.Sunday ? 6 : startOfToday.DayOfWeek - DayOfWeek.Monday));
        var endOfWeek = startOfWeek.AddDays(7);
        var startOfMonth = new DateTime(now.Year, now.Month, 1);
        var endOfMonth = startOfMonth.AddMonths(1);

        var tasks = await _taskRepository.GetForDashboardAsync(cancellationToken);

        var todayTasks = tasks
            .Where(x => x.DueDate >= startOfToday && x.DueDate < endOfToday)
            .OrderBy(x => x.DueDate)
            .Take(6)
            .Select(x => x.ToDashboardTaskDto())
            .ToArray();

        var weekTasks = tasks
            .Where(x => x.DueDate >= startOfWeek && x.DueDate < endOfWeek)
            .OrderBy(x => x.DueDate)
            .Take(8)
            .Select(x => x.ToDashboardTaskDto())
            .ToArray();

        var monthTasks = tasks
            .Where(x => x.DueDate >= startOfMonth && x.DueDate < endOfMonth)
            .OrderBy(x => x.DueDate)
            .Take(10)
            .Select(x => x.ToDashboardTaskDto())
            .ToArray();

        var categorySummaries = tasks
            .GroupBy(x => new { x.CategoryId, Name = x.Category!.Name, x.Category.Color })
            .Select(group => new SummarySliceDto(group.Key.Name, group.Count(), group.Key.Color))
            .OrderByDescending(x => x.Count)
            .ThenBy(x => x.Label)
            .ToArray();

        var statusSummaries = Enum.GetValues<TaskStatusEnum>()
            .Select(status => new SummarySliceDto(status.ToString(), tasks.Count(x => x.Status == status)))
            .ToArray();

        return new DashboardSummaryDto(
            tasks.Count,
            tasks.Count(x => x.IsCompleted),
            tasks.Count(x => x.Status == TaskStatusEnum.Pending),
            tasks.Count(x => x.Status == TaskStatusEnum.InProgress),
            tasks.Count(x => x.DueDate.HasValue && x.DueDate < now && !x.IsCompleted),
            tasks.Count(x => x.DueDate >= startOfToday && x.DueDate < endOfToday),
            tasks.Count(x => x.DueDate >= startOfWeek && x.DueDate < endOfWeek),
            tasks.Count(x => x.DueDate >= startOfMonth && x.DueDate < endOfMonth),
            categorySummaries,
            statusSummaries,
            todayTasks,
            weekTasks,
            monthTasks);
    }
}
