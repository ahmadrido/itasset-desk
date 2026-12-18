using ItAssetDesk.Api.Dtos;

namespace ItAssetDesk.Api.Middleware;

public class ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (BadHttpRequestException ex)
        {
            logger.LogWarning(ex, "Bad request");
            await Write(context, 400, "Permintaan tidak valid.");
        }
        catch (Exception ex)
        {
            // Detail hanya masuk log server, tidak pernah dikirim ke klien.
            logger.LogError(ex, "Unhandled exception on {Method} {Path}", context.Request.Method, context.Request.Path);
            await Write(context, 500, "Terjadi kesalahan pada server. Silakan coba lagi.");
        }
    }

    private static async Task Write(HttpContext context, int status, string message)
    {
        if (context.Response.HasStarted) return;
        context.Response.Clear();
        context.Response.StatusCode = status;
        await context.Response.WriteAsJsonAsync(new ApiError(status, message));
    }
}
