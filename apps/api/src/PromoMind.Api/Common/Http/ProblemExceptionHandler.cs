using Microsoft.AspNetCore.Diagnostics;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace PromoMind.Api;

/// <summary>
/// Transforma em resposta de CLIENTE os erros que são entrada do cliente ou corrida entre dois
/// toques, e que sem isto chegavam como 500 genérico.
///
/// <para><b>Por que existe.</b> Uma bateria de abuso contra o torneio de arena (06/10/2026)
/// achou 152 exceções não tratadas, todas da mesma família: texto com caractere NUL, valor que
/// estoura <c>numeric(10,2)</c>, nome maior que a coluna, duplo toque que bate no índice único,
/// JSON malformado. Cada endpoint conferir tudo à mão é o que a esquece; o banco é a última
/// linha, e o que ele recusa tem de voltar como "422/409 com frase", não como "algo deu errado".
/// Os endpoints continuam validando o que dá para dizer melhor (com o nome do campo); isto é a
/// rede por baixo.</para>
///
/// <para>Tudo o que não é reconhecido aqui devolve <c>false</c> e segue o caminho normal (500).
/// Bug de verdade não pode ser mascarado de erro do cliente.</para>
/// </summary>
public sealed class ProblemExceptionHandler(
    IProblemDetailsService problemDetails,
    ILogger<ProblemExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        var mapeado = Mapear(exception);
        if (mapeado is null) return false;

        // Aviso, e não erro: é entrada do cliente, não falha do servidor.
        logger.LogWarning(exception, "Requisição recusada ({Status}): {Titulo}", mapeado.Value.Status, mapeado.Value.Titulo);

        httpContext.Response.StatusCode = mapeado.Value.Status;
        return await problemDetails.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = httpContext,
            ProblemDetails = { Status = mapeado.Value.Status, Title = mapeado.Value.Titulo },
        });
    }

    /// <summary>O status e a frase para a pessoa, ou nulo quando o erro não é do cliente.</summary>
    public static (int Status, string Titulo)? Mapear(Exception exception)
    {
        // Corpo malformado, tipo errado, parâmetro que não converte. Em produção o framework já
        // responde 400; em Development ele lança (ThrowOnBadRequest) e virava 500, o que
        // escondia o 400 de verdade de quem testa em dev.
        if (exception is BadHttpRequestException http)
        {
            var status = http.StatusCode is >= 400 and < 500 ? http.StatusCode : StatusCodes.Status400BadRequest;
            return status == StatusCodes.Status413PayloadTooLarge
                ? (status, "O envio é grande demais.")
                : (status, "Não foi possível ler os dados enviados. Confira e tente de novo.");
        }

        // Dois toques ao mesmo tempo: o segundo achou o registro já alterado.
        if (exception is DbUpdateConcurrencyException)
            return (StatusCodes.Status409Conflict, "Outra ação mexeu nisto ao mesmo tempo. Atualize a tela e tente de novo.");

        var postgres = exception as PostgresException
            ?? (exception as DbUpdateException)?.InnerException as PostgresException;
        if (postgres is null) return null;

        return postgres.SqlState switch
        {
            PostgresErrorCodes.UniqueViolation =>
                (StatusCodes.Status409Conflict, "Esta ação já foi registrada. Atualize a tela e confira o resultado."),
            PostgresErrorCodes.ForeignKeyViolation =>
                (StatusCodes.Status409Conflict, "Algo relacionado a esta ação não existe mais. Atualize a tela e tente de novo."),
            PostgresErrorCodes.SerializationFailure or PostgresErrorCodes.DeadlockDetected =>
                (StatusCodes.Status409Conflict, "Outra ação mexeu nisto ao mesmo tempo. Atualize a tela e tente de novo."),
            PostgresErrorCodes.StringDataRightTruncation =>
                (StatusCodes.Status422UnprocessableEntity, "Algum texto está longo demais."),
            PostgresErrorCodes.NumericValueOutOfRange =>
                (StatusCodes.Status422UnprocessableEntity, "Algum valor está acima do limite permitido."),
            PostgresErrorCodes.CharacterNotInRepertoire or PostgresErrorCodes.UntranslatableCharacter =>
                (StatusCodes.Status422UnprocessableEntity, "Algum texto tem caracteres que não são aceitos."),
            PostgresErrorCodes.DatetimeFieldOverflow or PostgresErrorCodes.InvalidDatetimeFormat =>
                (StatusCodes.Status422UnprocessableEntity, "Alguma data está fora do limite permitido."),
            _ => null,
        };
    }
}
