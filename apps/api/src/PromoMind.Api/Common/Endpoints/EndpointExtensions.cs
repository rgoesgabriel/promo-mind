using System.Reflection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace PromoMind.Api;

public static class EndpointExtensions
{
    /// <summary>Descobre e registra todas as implementações de IEndpoint do assembly.</summary>
    public static IServiceCollection AddEndpoints(this IServiceCollection services, Assembly assembly)
    {
        ServiceDescriptor[] descriptors = assembly.DefinedTypes
            .Where(t => t is { IsAbstract: false, IsInterface: false } && t.IsAssignableTo(typeof(IEndpoint)))
            .Select(t => ServiceDescriptor.Transient(typeof(IEndpoint), t.AsType()))
            .ToArray();

        services.TryAddEnumerable(descriptors);
        return services;
    }

    /// <summary>Mapeia todos os endpoints registrados dentro do route builder informado.</summary>
    public static IApplicationBuilder MapEndpoints(this WebApplication app, IEndpointRouteBuilder builder)
    {
        var endpoints = app.Services.GetRequiredService<IEnumerable<IEndpoint>>();
        foreach (var endpoint in endpoints)
        {
            endpoint.MapEndpoint(builder);
        }

        return app;
    }
}
