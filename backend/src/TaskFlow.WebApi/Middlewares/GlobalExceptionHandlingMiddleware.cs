using FluentValidation;
using System.Net;
using System.Text.Json;
using TaskFlow.Application.Common;
using TaskFlow.Application.Common.Exceptions;

namespace TaskFlow.WebApi.Middlewares;

public sealed class GlobalExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionHandlingMiddleware> _logger;

    public GlobalExceptionHandlingMiddleware(RequestDelegate next, ILogger<GlobalExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (ValidationException validationException)
        {
            context.Response.StatusCode = (int)HttpStatusCode.BadRequest;
            context.Response.ContentType = "application/json";

            var errors = validationException.Errors
                .Select(x => x.ErrorMessage)
                .Distinct()
                .ToArray();

            var response = ApiResponse<object>.Fail("Validation failed.", errors);
            await context.Response.WriteAsync(JsonSerializer.Serialize(response));
        }
        catch (NotFoundException notFoundException)
        {
            await WriteErrorAsync(context, HttpStatusCode.NotFound, notFoundException.Message);
        }
        catch (ConflictException conflictException)
        {
            await WriteErrorAsync(context, HttpStatusCode.Conflict, conflictException.Message);
        }
        catch (AppException appException)
        {
            await WriteErrorAsync(context, HttpStatusCode.BadRequest, appException.Message);
        }
        catch (Exception exception)
        {
            _logger.LogError(exception, "Unhandled exception occurred.");
            await WriteErrorAsync(context, HttpStatusCode.InternalServerError, "An unexpected error occurred.");
        }
    }

    private static async Task WriteErrorAsync(HttpContext context, HttpStatusCode statusCode, string message)
    {
        context.Response.StatusCode = (int)statusCode;
        context.Response.ContentType = "application/json";

        var response = ApiResponse<object>.Fail(message);
        await context.Response.WriteAsync(JsonSerializer.Serialize(response));
    }
}
