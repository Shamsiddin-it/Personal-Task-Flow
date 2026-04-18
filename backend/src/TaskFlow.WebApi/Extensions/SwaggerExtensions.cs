using Microsoft.OpenApi.Models;

namespace TaskFlow.WebApi.Extensions;

public static class SwaggerExtensions
{
    public static IServiceCollection AddTaskFlowSwagger(this IServiceCollection services)
    {
        services.AddEndpointsApiExplorer();
        services.AddSwaggerGen(options =>
        {
            options.SwaggerDoc("v1", new OpenApiInfo
            {
                Title = "TaskFlow API",
                Version = "v1",
                Description = "Personal task management API for the TaskFlow MVP."
            });
        });

        return services;
    }
}
