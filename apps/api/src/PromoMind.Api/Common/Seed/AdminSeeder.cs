namespace PromoMind.Api;

/// <summary>
/// Cria a PRIMEIRA conta quando o banco ainda não tem nenhuma.
///
/// <para>Não existe cadastro público: sem isto, ninguém conseguiria entrar numa instalação nova.
/// O usuário e a senha vêm da configuração (<c>Seed:AdminUsername</c> e <c>Seed:AdminPassword</c>,
/// ou as variáveis <c>Seed__AdminUsername</c> e <c>Seed__AdminPassword</c> no servidor) e só valem
/// enquanto a tabela de usuários está vazia: depois da primeira conta, mexer na configuração não
/// cria nem troca nada. A senha do desenvolvimento mora em <c>appsettings.Development.json</c>;
/// em produção ela vem do ambiente e nunca do repositório.</para>
/// </summary>
public static class AdminSeeder
{
    public static async Task SeedAsync(IServiceProvider services, IConfiguration config, ILogger logger, CancellationToken ct = default)
    {
        var username = config["Seed:AdminUsername"];
        var password = config["Seed:AdminPassword"];
        if (string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(password)) return;

        await using var scope = services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        if (await db.Users.AnyAsync(ct)) return;

        var passwords = scope.ServiceProvider.GetRequiredService<PasswordService>();
        var name = config["Seed:AdminName"];
        db.Users.Add(new User
        {
            Username = User.Normalize(username),
            Name = string.IsNullOrWhiteSpace(name) ? "Administrador" : name.Trim(),
            PasswordHash = passwords.Hash(password),
        });
        await db.SaveChangesAsync(ct);
        logger.LogInformation("Conta inicial '{Username}' criada.", User.Normalize(username));
    }
}
