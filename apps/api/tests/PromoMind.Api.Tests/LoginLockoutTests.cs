using PromoMind.Api;

namespace PromoMind.Api.Tests;

/// <summary>O bloqueio por tentativas: o que impede a tela de login de virar um campo de testar senhas.</summary>
public class LoginLockoutTests
{
    private static readonly DateTimeOffset Agora = new(2026, 12, 3, 12, 0, 0, TimeSpan.Zero);
    private static readonly LoginOptions Regra = new() { MaxFailedAttempts = 3, LockoutMinutes = 10 };

    private static User Usuario() => new() { Username = "ana", Name = "Ana", PasswordHash = "x" };

    [Fact]
    public void Abaixo_do_limite_a_conta_continua_aberta()
    {
        var u = Usuario();
        LoginLockout.RegisterFailure(u, Regra, Agora);
        LoginLockout.RegisterFailure(u, Regra, Agora);

        Assert.Equal(2, u.FailedLoginAttempts);
        Assert.False(LoginLockout.IsLocked(u, Agora));
    }

    [Fact]
    public void No_limite_a_conta_tranca_e_a_contagem_zera()
    {
        var u = Usuario();
        for (var i = 0; i < 3; i++) LoginLockout.RegisterFailure(u, Regra, Agora);

        Assert.True(LoginLockout.IsLocked(u, Agora));
        Assert.Equal(0, u.FailedLoginAttempts);
        Assert.Equal(Agora.AddMinutes(10), u.LockedUntil);
    }

    [Fact]
    public void Passado_o_prazo_a_conta_destranca()
    {
        var u = Usuario();
        for (var i = 0; i < 3; i++) LoginLockout.RegisterFailure(u, Regra, Agora);

        Assert.False(LoginLockout.IsLocked(u, Agora.AddMinutes(10)));
    }

    [Fact]
    public void O_acerto_zera_a_contagem_e_marca_o_ultimo_acesso()
    {
        var u = Usuario();
        LoginLockout.RegisterFailure(u, Regra, Agora);
        LoginLockout.RegisterSuccess(u, Agora);

        Assert.Equal(0, u.FailedLoginAttempts);
        Assert.Null(u.LockedUntil);
        Assert.Equal(Agora, u.LastLoginAt);
    }

    [Fact]
    public void O_Retry_After_nunca_e_menor_que_um_segundo()
    {
        var u = Usuario();
        u.LockedUntil = Agora.AddMilliseconds(200);

        Assert.Equal(1, LoginLockout.SecondsLeft(u, Agora));
    }
}
