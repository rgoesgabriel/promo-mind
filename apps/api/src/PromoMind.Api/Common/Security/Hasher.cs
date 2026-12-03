using System.Security.Cryptography;
using System.Text;

namespace PromoMind.Api;

/// <summary>
/// Hash de valores sensíveis que guardamos no banco (refresh token).
/// Nunca armazenamos o valor em claro.
/// </summary>
public static class Hasher
{
    public static string Sha256(string input)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(input));
        return Convert.ToHexString(bytes);
    }
}
