using Microsoft.Extensions.Options;

namespace PromoMind.Api;

/// <summary>
/// Renova a sessão SEM rotacionar: valida o refresh token, emite um novo ACCESS token e ESTENDE a
/// validade do mesmo refresh (deslizante). O refresh só é revogado no logout.
/// POST /v1/auth/refresh
///
/// <para>Sem rotação de propósito: a web renova a sessão a cada abertura de página, e uma
/// rotação interrompida no meio (aba fechada, rede que caiu) derrubaria a sessão de quem não fez
/// nada. A conta desligada deixa de renovar aqui mesmo, então "desligar" vale em até o tempo de
/// vida do access token (15 min).</para>
/// </summary>
public sealed class RefreshTokenEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/auth/refresh", Handle)
            .AddEndpointFilter<ValidationFilter<Request>>()
            .WithName("RefreshToken")
            .WithTags("Auth")
            .Produces<Response>(StatusCodes.Status200OK)
            .ProducesValidationProblem()
            .ProducesProblem(StatusCodes.Status401Unauthorized)
            .AllowAnonymous();
    }

    public sealed record Request(string RefreshToken);

    public sealed record Response(string AccessToken, string RefreshToken, int ExpiresInSeconds);

    public sealed class Validator : AbstractValidator<Request>
    {
        public Validator()
        {
            RuleFor(x => x.RefreshToken).NotEmpty();
        }
    }

    private static async Task<IResult> Handle(
        Request request,
        AppDbContext db,
        TokenService tokens,
        IOptions<JwtOptions> jwtOptions,
        CancellationToken ct)
    {
        var now = DateTimeOffset.UtcNow;
        var hash = Hasher.Sha256(request.RefreshToken);
        var stored = await db.RefreshTokens.FirstOrDefaultAsync(r => r.TokenHash == hash, ct);

        if (stored is null || stored.RevokedAt is not null)
        {
            return Results.Problem(statusCode: StatusCodes.Status401Unauthorized, title: "Sessão inválida.");
        }

        if (stored.ExpiresAt <= now)
        {
            return Results.Problem(statusCode: StatusCodes.Status401Unauthorized, title: "Sessão expirada.");
        }

        var user = await db.Users.FindAsync([stored.UserId], ct);
        if (user is null || !user.IsActive)
        {
            return Results.Problem(statusCode: StatusCodes.Status401Unauthorized, title: "Sessão inválida.");
        }

        stored.ExpiresAt = now.AddDays(jwtOptions.Value.RefreshTokenDays);

        var (accessToken, expiresAt) = tokens.CreateAccessToken(user);
        await db.SaveChangesAsync(ct);

        var expiresIn = (int)(expiresAt - now).TotalSeconds;
        return Results.Ok(new Response(accessToken, request.RefreshToken, expiresIn));
    }
}
