using System.Text.Json;

namespace PicoCRM.Api.Middleware;

public sealed class ApiExceptionMiddleware(RequestDelegate next, ILogger<ApiExceptionMiddleware> logger)
{
    public async Task Invoke(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (UnauthorizedAccessException ex)
        {
            logger.LogWarning(ex, "Unauthorized");
            await WriteAsync(context, StatusCodes.Status401Unauthorized, "دسترسی شما معتبر نیست. لطفاً دوباره وارد شوید.");
        }
        catch (HttpRequestException ex)
        {
            logger.LogError(ex, "HubSpot downstream failure");
            await WriteAsync(context, StatusCodes.Status503ServiceUnavailable, "سرویس هاب‌اسپات در دسترس نیست. لطفاً کمی بعد تلاش کنید.");
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Unhandled error");
            await WriteAsync(context, StatusCodes.Status500InternalServerError, "خطای غیرمنتظره رخ داد. دوباره تلاش کنید.");
        }
    }

    private static Task WriteAsync(HttpContext context, int statusCode, string messageFa)
    {
        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/json";
        return context.Response.WriteAsync(JsonSerializer.Serialize(new { پیام = messageFa }));
    }
}
