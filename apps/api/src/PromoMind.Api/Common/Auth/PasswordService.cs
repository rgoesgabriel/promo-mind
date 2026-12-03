using Microsoft.AspNetCore.Identity;

namespace PromoMind.Api;

/// <summary>
/// Faz e confere o hash das senhas, com o <see cref="PasswordHasher{TUser}"/> do próprio ASP.NET
/// (PBKDF2, sal por senha, iterações dentro do texto: dá para subir o custo no futuro e as
/// senhas antigas continuam valendo).
///
/// <para>Existe como serviço, e não como chamada solta, por dois motivos: a API sabe se o hash
/// precisa ser refeito (<see cref="NeedsRehash"/>) e o login consegue gastar o MESMO tempo quando o
/// usuário não existe (<see cref="BurnTime"/>), para a resposta não revelar quais usuários existem.</para>
/// </summary>
public sealed class PasswordService
{
    private static readonly User Nobody = new() { Username = "-", Name = "-", PasswordHash = "-" };
    private readonly PasswordHasher<User> _hasher = new();

    // Um hash válido de uma senha que ninguém conhece, para gastar tempo de verificação de verdade.
    private readonly string _decoy;

    public PasswordService() => _decoy = _hasher.HashPassword(Nobody, Guid.NewGuid().ToString("N"));

    public string Hash(string password) => _hasher.HashPassword(Nobody, password);

    public bool Verify(string hash, string password) =>
        _hasher.VerifyHashedPassword(Nobody, hash, password) != PasswordVerificationResult.Failed;

    public bool NeedsRehash(string hash, string password) =>
        _hasher.VerifyHashedPassword(Nobody, hash, password) == PasswordVerificationResult.SuccessRehashNeeded;

    /// <summary>Gasta o tempo de uma verificação, para "usuário que não existe" demorar o mesmo que "senha errada".</summary>
    public void BurnTime(string password) => _hasher.VerifyHashedPassword(Nobody, _decoy, password);
}
