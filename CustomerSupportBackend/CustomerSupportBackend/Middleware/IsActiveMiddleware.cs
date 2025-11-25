using CustomerSupportBackend.Data;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;

namespace CustomerSupportBackend.Middleware
{
    public class IsActiveMiddleware
    {
        private readonly RequestDelegate _next;
        public IsActiveMiddleware(RequestDelegate next) { _next = next; }

        public async Task InvokeAsync(HttpContext context, AppDbContext db)
        {
            if (context.User?.Identity?.IsAuthenticated == true)
            {
                var idClaim = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (int.TryParse(idClaim, out var userId))
                {
                    var user = await db.Users.FindAsync(userId);
                    if (user == null || !user.IsActive)
                    {
                        context.Response.StatusCode = StatusCodes.Status403Forbidden;
                        await context.Response.WriteAsJsonAsync(new { message = "User is deactivated or not found." });
                        return;
                    }
                }
            }

            await _next(context);
        }
    }
}
