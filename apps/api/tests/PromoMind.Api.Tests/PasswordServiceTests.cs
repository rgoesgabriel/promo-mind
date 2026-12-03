using PromoMind.Api;

namespace PromoMind.Api.Tests;

public class PasswordServiceTests
{
    private readonly PasswordService _senhas = new();

    [Fact]
    public void A_senha_certa_confere_e_a_errada_nao()
    {
        var hash = _senhas.Hash("uma-senha-longa");

        Assert.True(_senhas.Verify(hash, "uma-senha-longa"));
        Assert.False(_senhas.Verify(hash, "outra-senha"));
    }

    [Fact]
    public void O_hash_nunca_contem_a_senha_e_muda_a_cada_vez()
    {
        var a = _senhas.Hash("uma-senha-longa");
        var b = _senhas.Hash("uma-senha-longa");

        Assert.DoesNotContain("uma-senha-longa", a);
        Assert.NotEqual(a, b); // sal diferente por senha
    }

    [Fact]
    public void O_nome_de_usuario_e_normalizado()
    {
        Assert.Equal("ana.souza", User.Normalize("  Ana.Souza "));
    }
}
