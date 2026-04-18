using TaskFlow.Application.DTOs.Dashboard;

namespace TaskFlow.Application.Interfaces.Services;

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync(CancellationToken cancellationToken);
}
