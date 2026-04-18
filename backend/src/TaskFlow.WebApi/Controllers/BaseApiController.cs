using Microsoft.AspNetCore.Mvc;

namespace TaskFlow.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public abstract class BaseApiController : ControllerBase
{
}
