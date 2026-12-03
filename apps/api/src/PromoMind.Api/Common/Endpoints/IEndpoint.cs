namespace PromoMind.Api;

/// <summary>
/// Uma "fatia" vertical que registra a si mesma no roteamento. Cada endpoint é
/// autocontido (request, validação, handler, resposta).
/// </summary>
public interface IEndpoint
{
    void MapEndpoint(IEndpointRouteBuilder app);
}
