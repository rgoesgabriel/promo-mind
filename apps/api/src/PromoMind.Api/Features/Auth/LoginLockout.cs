namespace PromoMind.Api;

/// <summary>Quantas senhas erradas a conta aguenta e por quanto tempo ela fica trancada depois disso.</summary>
public sealed class LoginOptions
{
    public const string SectionName = "Login";

    public int MaxFailedAttempts { get; set; } = 5;
    public int LockoutMinutes { get; set; } = 15;
}

/// <summary>
/// A regra do bloqueio por tentativas, pura (sem banco, sem relógio próprio) para ter teste.
///
/// <para>Sem ela, a tela de login seria um campo onde se testa senha à vontade. O bloqueio é por
/// CONTA, e não por IP: atrás de um proxy todo mundo tem o mesmo endereço, e um IP trancado
/// derrubaria quem não fez nada.</para>
/// </summary>
public static class LoginLockout
{
    public static bool IsLocked(User user, DateTimeOffset now) =>
        user.LockedUntil is { } until && until > now;

    /// <summary>Registra uma senha errada e, ao atingir o limite, tranca a conta e zera a contagem.</summary>
    public static void RegisterFailure(User user, LoginOptions options, DateTimeOffset now)
    {
        user.FailedLoginAttempts++;
        if (user.FailedLoginAttempts < options.MaxFailedAttempts) return;

        user.LockedUntil = now.AddMinutes(options.LockoutMinutes);
        user.FailedLoginAttempts = 0;
    }

    public static void RegisterSuccess(User user, DateTimeOffset now)
    {
        user.FailedLoginAttempts = 0;
        user.LockedUntil = null;
        user.LastLoginAt = now;
    }

    /// <summary>Segundos até a conta destrancar (para o <c>Retry-After</c>), no mínimo 1.</summary>
    public static int SecondsLeft(User user, DateTimeOffset now) =>
        user.LockedUntil is { } until ? Math.Max(1, (int)Math.Ceiling((until - now).TotalSeconds)) : 0;
}
