using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace PromoMind.Api;

/// <summary>
/// Retorna o usuário autenticado. Exercita a proteção por JWT (RequireAuthorization).
/// GET /v1/me
/// </summary>
public sealed class MeEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/me", Handle)
            .WithName("Me")
            .WithTags("Users")
            .Produces<Response>(StatusCodes.Status200OK)
            .ProducesProblem(StatusCodes.Status401Unauthorized)
            .RequireAuthorization();
    }

    public sealed record Response(Guid Id, string Username, string Name);

    private static async Task<IResult> Handle(
        ClaimsPrincipal principal,
        AppDbContext db,
        CancellationToken ct)
    {
        var sub = principal.FindFirstValue(JwtRegisteredClaimNames.Sub);
        if (!Guid.TryParse(sub, out var userId))
        {
            return Results.Unauthorized();
        }

        var user = await db.Users.FindAsync([userId], ct);
        if (user is null || !user.IsActive)
        {
            return Results.Unauthorized();
        }

        return Results.Ok(new Response(user.Id, user.Username, user.Name));
    }
}
