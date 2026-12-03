namespace PromoMind.Api;

/// <summary>
/// Quem usa o painel. Não há cadastro público: as contas nascem do seed (a primeira) ou da
/// administração. A identidade é o <see cref="Username"/>; não existe e-mail, telefone, código
/// por mensagem nem login social.
/// </summary>
public sealed class User
{
    public Guid Id { get; set; } = Guid.NewGuid();

    /// <summary>Nome de usuário, SEMPRE em minúsculas e sem espaços nas pontas (ver <see cref="Normalize"/>). Único.</summary>
    public string Username { get; set; } = default!;

    /// <summary>Como a pessoa aparece na tela (cabeçalho, painel da conta).</summary>
    public string Name { get; set; } = default!;

    /// <summary>Resultado do <see cref="PasswordService"/>: algoritmo, sal e iterações vão dentro do texto. A senha em claro nunca é gravada.</summary>
    public string PasswordHash { get; set; } = default!;

    /// <summary>Conta desligada não entra, e as sessões que ela já tinha deixam de renovar.</summary>
    public bool IsActive { get; set; } = true;

    /// <summary>Senhas erradas seguidas. Zera no primeiro acerto. Ver <see cref="LoginLockout"/>.</summary>
    public int FailedLoginAttempts { get; set; }

    /// <summary>Enquanto estiver no futuro, a conta recusa o login, mesmo com a senha certa.</summary>
    public DateTimeOffset? LockedUntil { get; set; }

    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? LastLoginAt { get; set; }

    /// <summary>A forma canônica do nome de usuário: é ela que se grava e que se compara.</summary>
    public static string Normalize(string username) => username.Trim().ToLowerInvariant();
}
