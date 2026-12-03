using Microsoft.Extensions.Options;

namespace PromoMind.Api;

/// <summary>
/// Entra com usuário e senha e emite a sessão (access + refresh).
/// POST /v1/auth/login
///
/// <para>A resposta de "usuário não existe", "senha errada" e "conta desligada" é a MESMA frase
/// (e gasta o mesmo tempo): dizer qual dos três aconteceu entregaria a lista de usuários para
/// quem estiver tentando adivinhar. Só o bloqueio por tentativas fala claro (429), porque ele
/// só chega a quem já errou a senha de uma conta que existe.</para>
/// </summary>
public sealed class LoginEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/auth/login", Handle)
            .AddEndpointFilter<ValidationFilter<Request>>()
            .WithName("Login")
            .WithTags("Auth")
            .Produces<Response>(StatusCodes.Status200OK)
            .ProducesValidationProblem()
            .ProducesProblem(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status429TooManyRequests)
            .AllowAnonymous();
    }

    public sealed record Request(string Username, string Password);

    public sealed record Response(string AccessToken, string RefreshToken, int ExpiresInSeconds);

    public sealed class Validator : AbstractValidator<Request>
    {
        public Validator()
        {
            RuleFor(x => x.Username).NotEmpty().MaximumLength(64);
            // O teto existe para ninguém mandar um corpo de megabytes ao PBKDF2.
            RuleFor(x => x.Password).NotEmpty().MaximumLength(128);
        }
    }

    internal const string InvalidCredentials = "Usuário ou senha inválidos.";

    private static async Task<IResult> Handle(
        Request request,
        AppDbContext db,
        TokenService tokens,
        PasswordService passwords,
        IOptions<JwtOptions> jwtOptions,
        IOptions<LoginOptions> loginOptions,
        CancellationToken ct)
    {
        var now = DateTimeOffset.UtcNow;
        var username = User.Normalize(request.Username);
        var user = await db.Users.FirstOrDefaultAsync(u => u.Username == username, ct);

        if (user is null)
        {
            passwords.BurnTime(request.Password);
            return Results.Problem(statusCode: StatusCodes.Status401Unauthorized, title: InvalidCredentials);
        }

        if (LoginLockout.IsLocked(user, now))
        {
            return TooManyAttempts(user, now);
        }

        if (!user.IsActive || !passwords.Verify(user.PasswordHash, request.Password))
        {
            if (user.IsActive)
            {
                LoginLockout.RegisterFailure(user, loginOptions.Value, now);
                await db.SaveChangesAsync(ct);
                // A tentativa que acabou de trancar a conta já responde como trancada.
                if (LoginLockout.IsLocked(user, now)) return TooManyAttempts(user, now);
            }

            return Results.Problem(statusCode: StatusCodes.Status401Unauthorized, title: InvalidCredentials);
        }

        if (passwords.NeedsRehash(user.PasswordHash, request.Password))
        {
            user.PasswordHash = passwords.Hash(request.Password);
        }

        LoginLockout.RegisterSuccess(user, now);

        var (accessToken, expiresAt) = tokens.CreateAccessToken(user);
        var refreshToken = tokens.CreateRefreshToken();

        db.RefreshTokens.Add(new RefreshToken
        {
            UserId = user.Id,
            TokenHash = Hasher.Sha256(refreshToken),
            ExpiresAt = now.AddDays(jwtOptions.Value.RefreshTokenDays),
        });
        await db.SaveChangesAsync(ct);

        var expiresIn = (int)(expiresAt - now).TotalSeconds;
        return Results.Ok(new Response(accessToken, refreshToken, expiresIn));
    }

    private static IResult TooManyAttempts(User user, DateTimeOffset now)
    {
        var seconds = LoginLockout.SecondsLeft(user, now);
        var minutes = Math.Max(1, (int)Math.Ceiling(seconds / 60.0));
        return Results.Problem(
            statusCode: StatusCodes.Status429TooManyRequests,
            title: $"Muitas tentativas. Tente de novo em {minutes} min.",
            extensions: new Dictionary<string, object?> { ["retryAfterSeconds"] = seconds });
    }
}
