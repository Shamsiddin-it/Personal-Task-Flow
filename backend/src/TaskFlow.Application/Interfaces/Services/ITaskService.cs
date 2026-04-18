using TaskFlow.Application.Common;
using TaskFlow.Application.DTOs.Tasks;

namespace TaskFlow.Application.Interfaces.Services;

public interface ITaskService
{
    Task<PagedResult<TaskDto>> GetPagedAsync(TaskQueryParameters query, CancellationToken cancellationToken);
    Task<TaskDto> GetByIdAsync(Guid id, CancellationToken cancellationToken);
    Task<TaskDto> CreateAsync(CreateTaskRequest request, CancellationToken cancellationToken);
    Task<TaskDto> UpdateAsync(Guid id, UpdateTaskRequest request, CancellationToken cancellationToken);
    Task<TaskDto> UpdateStatusAsync(Guid id, UpdateTaskStatusRequest request, CancellationToken cancellationToken);
    Task<TaskDto> SetCompletionAsync(Guid id, SetTaskCompletionRequest request, CancellationToken cancellationToken);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken);
}
