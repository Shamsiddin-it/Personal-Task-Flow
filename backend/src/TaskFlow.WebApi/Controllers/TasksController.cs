using Microsoft.AspNetCore.Mvc;
using TaskFlow.Application.Common;
using TaskFlow.Application.DTOs.Tasks;
using TaskFlow.Application.Interfaces.Services;

namespace TaskFlow.WebApi.Controllers;

public sealed class TasksController : BaseApiController
{
    private readonly ITaskService _taskService;

    public TasksController(ITaskService taskService)
    {
        _taskService = taskService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] TaskQueryParameters query, CancellationToken cancellationToken)
    {
        var result = await _taskService.GetPagedAsync(query, cancellationToken);
        return Ok(ApiResponse<PagedResult<TaskDto>>.Ok(result));
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
    {
        var task = await _taskService.GetByIdAsync(id, cancellationToken);
        return Ok(ApiResponse<TaskDto>.Ok(task));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTaskRequest request, CancellationToken cancellationToken)
    {
        var task = await _taskService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = task.Id }, ApiResponse<TaskDto>.Ok(task, "Task created."));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateTaskRequest request, CancellationToken cancellationToken)
    {
        var task = await _taskService.UpdateAsync(id, request, cancellationToken);
        return Ok(ApiResponse<TaskDto>.Ok(task, "Task updated."));
    }

    [HttpPatch("{id:guid}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateTaskStatusRequest request, CancellationToken cancellationToken)
    {
        var task = await _taskService.UpdateStatusAsync(id, request, cancellationToken);
        return Ok(ApiResponse<TaskDto>.Ok(task, "Task status updated."));
    }

    [HttpPatch("{id:guid}/complete")]
    public async Task<IActionResult> SetCompletion(Guid id, [FromBody] SetTaskCompletionRequest request, CancellationToken cancellationToken)
    {
        var task = await _taskService.SetCompletionAsync(id, request, cancellationToken);
        return Ok(ApiResponse<TaskDto>.Ok(task, "Task completion updated."));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _taskService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
