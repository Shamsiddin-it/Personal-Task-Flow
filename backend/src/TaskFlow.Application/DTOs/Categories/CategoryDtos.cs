namespace TaskFlow.Application.DTOs.Categories;

public sealed record CategoryDto(
    Guid Id,
    string Name,
    string Color,
    DateTime CreatedAt,
    int TaskCount);

public sealed record CreateCategoryRequest(
    string Name,
    string Color);

public sealed record UpdateCategoryRequest(
    string Name,
    string Color);
