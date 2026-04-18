using Microsoft.EntityFrameworkCore;
using TaskFlow.Application.Common;
using TaskFlow.Application.DTOs.Tasks;
using TaskFlow.Application.Interfaces.Repositories;
using TaskFlow.Domain.Entities;
using TaskFlow.Infrastructure.Data;

namespace TaskFlow.Infrastructure.Repositories;

public sealed class TaskRepository : ITaskRepository
{
    private readonly AppDbContext _dbContext;

    public TaskRepository(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<PagedResult<TaskItem>> GetPagedAsync(TaskQueryParameters query, CancellationToken cancellationToken)
    {
        var tasksQuery = ApplyQuery(_dbContext.Tasks.Include(x => x.Category).AsNoTracking(), query);

        var totalCount = await tasksQuery.CountAsync(cancellationToken);
        var items = await tasksQuery
            .Skip((query.PageNumber - 1) * query.PageSize)
            .Take(query.PageSize)
            .ToListAsync(cancellationToken);

        return new PagedResult<TaskItem>
        {
            Items = items,
            PageNumber = query.PageNumber,
            PageSize = query.PageSize,
            TotalCount = totalCount,
            TotalPages = (int)Math.Ceiling(totalCount / (double)query.PageSize)
        };
    }

    public Task<TaskItem?> GetByIdAsync(Guid id, CancellationToken cancellationToken) =>
        _dbContext.Tasks
            .Include(x => x.Category)
            .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

    public async Task<IReadOnlyCollection<TaskItem>> GetForDashboardAsync(CancellationToken cancellationToken) =>
        await _dbContext.Tasks
            .Include(x => x.Category)
            .AsNoTracking()
            .OrderBy(x => x.DueDate)
            .ToListAsync(cancellationToken);

    public async Task AddAsync(TaskItem task, CancellationToken cancellationToken) =>
        await _dbContext.Tasks.AddAsync(task, cancellationToken);

    public Task UpdateAsync(TaskItem task, CancellationToken cancellationToken)
    {
        _dbContext.Tasks.Update(task);
        return Task.CompletedTask;
    }

    public Task DeleteAsync(TaskItem task, CancellationToken cancellationToken)
    {
        _dbContext.Tasks.Remove(task);
        return Task.CompletedTask;
    }

    private static IQueryable<TaskItem> ApplyQuery(IQueryable<TaskItem> queryable, TaskQueryParameters query)
    {
        var now = DateTime.UtcNow;

        if (!string.IsNullOrWhiteSpace(query.SearchTerm))
        {
            var term = query.SearchTerm.Trim().ToLower();
            queryable = queryable.Where(x =>
                x.Title.ToLower().Contains(term) ||
                (x.Description != null && x.Description.ToLower().Contains(term)));
        }

        if (query.Status.HasValue)
        {
            queryable = queryable.Where(x => x.Status == query.Status.Value);
        }

        if (query.Priority.HasValue)
        {
            queryable = queryable.Where(x => x.Priority == query.Priority.Value);
        }

        if (query.CategoryId.HasValue)
        {
            queryable = queryable.Where(x => x.CategoryId == query.CategoryId.Value);
        }

        if (query.IsCompleted.HasValue)
        {
            queryable = queryable.Where(x => x.IsCompleted == query.IsCompleted.Value);
        }

        if (query.IsOverdue == true)
        {
            queryable = queryable.Where(x => x.DueDate.HasValue && x.DueDate.Value < now && !x.IsCompleted);
        }

        if (query.Day.HasValue)
        {
            var date = query.Day.Value.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);
            var nextDay = date.AddDays(1);
            queryable = queryable.Where(x => x.DueDate >= date && x.DueDate < nextDay);
        }

        if (query.TimeFrame.HasValue)
        {
            var today = now.Date;
            switch (query.TimeFrame.Value)
            {
                case TimeFrame.Today:
                    queryable = queryable.Where(x => x.DueDate >= today && x.DueDate < today.AddDays(1));
                    break;
                case TimeFrame.Week:
                    var startOfWeek = today.AddDays(-(int)(today.DayOfWeek == DayOfWeek.Sunday ? 6 : today.DayOfWeek - DayOfWeek.Monday));
                    var endOfWeek = startOfWeek.AddDays(7);
                    queryable = queryable.Where(x => x.DueDate >= startOfWeek && x.DueDate < endOfWeek);
                    break;
                case TimeFrame.Month:
                    var startOfMonth = new DateTime(today.Year, today.Month, 1);
                    var endOfMonth = startOfMonth.AddMonths(1);
                    queryable = queryable.Where(x => x.DueDate >= startOfMonth && x.DueDate < endOfMonth);
                    break;
            }
        }

        return ApplySorting(queryable, query.SortBy, query.SortDirection);
    }

    private static IQueryable<TaskItem> ApplySorting(IQueryable<TaskItem> queryable, string sortBy, string sortDirection)
    {
        var desc = sortDirection.Equals("desc", StringComparison.OrdinalIgnoreCase);
        var normalizedSortBy = sortBy.Trim().ToLowerInvariant();

        return normalizedSortBy switch
        {
            "createddate" or "createdat" =>
                desc ? queryable.OrderByDescending(x => x.CreatedAt) : queryable.OrderBy(x => x.CreatedAt),
            "priority" =>
                desc
                    ? queryable.OrderByDescending(x => x.Priority).ThenBy(x => x.Title)
                    : queryable.OrderBy(x => x.Priority).ThenBy(x => x.Title),
            "title" =>
                desc ? queryable.OrderByDescending(x => x.Title) : queryable.OrderBy(x => x.Title),
            _ =>
                desc
                    ? queryable.OrderByDescending(x => x.DueDate.HasValue).ThenByDescending(x => x.DueDate).ThenBy(x => x.Title)
                    : queryable.OrderBy(x => !x.DueDate.HasValue).ThenBy(x => x.DueDate).ThenBy(x => x.Title)
        };
    }
}
