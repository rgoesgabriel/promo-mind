namespace PromoMind.Api;

/// <summary>
/// Encerra a sessão: revoga o refresh token informado. Idempotente (sempre 204).
/// POST /v1/auth/logout
/// </summary>
public sealed class LogoutEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/auth/logout", Handle)
            .AddEndpointFilter<ValidationFilter<Request>>()
            .WithName("Logout")
            .WithTags("Auth")
            .Produces(StatusCodes.Status204NoContent)
            .ProducesValidationProblem()
            .AllowAnonymous();
    }

    public sealed record Request(string RefreshToken);

    public sealed class Validator : AbstractValidator<Request>
    {
        public Validator()
        {
            RuleFor(x => x.RefreshToken).NotEmpty();
        }
    }

    private static async Task<IResult> Handle(Request request, AppDbContext db, CancellationToken ct)
    {
        var hash = Hasher.Sha256(request.RefreshToken);
        var token = await db.RefreshTokens
            .FirstOrDefaultAsync(r => r.TokenHash == hash && r.RevokedAt == null, ct);

        if (token is not null)
        {
            token.RevokedAt = DateTimeOffset.UtcNow;
            await db.SaveChangesAsync(ct);
        }

        return Results.NoContent();
    }
}
