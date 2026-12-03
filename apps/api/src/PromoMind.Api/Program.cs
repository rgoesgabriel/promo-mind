using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;

var builder = WebApplication.CreateBuilder(args);

// --- Configuração ---
builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection(JwtOptions.SectionName));
builder.Services.Configure<LoginOptions>(builder.Configuration.GetSection(LoginOptions.SectionName));
var jwt = builder.Configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>()
          ?? throw new InvalidOperationException("Seção 'Jwt' ausente na configuração.");

// A chave de desenvolvimento está no repositório e portanto é pública: fora do desenvolvimento a
// API recusa subir com ela (ou com uma curta demais para o HMAC-SHA256).
if (!builder.Environment.IsDevelopment()
    && (jwt.SigningKey.StartsWith("dev-only", StringComparison.Ordinal) || jwt.SigningKey.Length < 32))
{
    throw new InvalidOperationException(
        "Jwt:SigningKey precisa ser um segredo próprio com 32+ caracteres fora do desenvolvimento (variável Jwt__SigningKey).");
}

// --- Banco (PostgreSQL) ---
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("Default")));

// --- Autenticação / Autorização ---
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        // Mantém os nomes de claim originais do JWT (ex: "sub"), sem remapear.
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwt.Issuer,
            ValidateAudience = true,
            ValidAudience = jwt.Audience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.SigningKey)),
            ValidateLifetime = true,
        };
    });
builder.Services.AddAuthorization();

// --- CORS (dev): a web roda noutra porta. Em produção a web mora na mesma origem da API (o proxy
// manda /v1/* para cá), então não há CORS a liberar. ---
builder.Services.AddCors(options =>
    options.AddPolicy("dev", policy => policy
        .WithOrigins(builder.Configuration.GetSection("Cors:Origins").Get<string[]>() ?? [])
        .AllowAnyHeader()
        .AllowAnyMethod()));

// --- Serviços da aplicação ---
builder.Services.AddScoped<TokenService>();
builder.Services.AddSingleton<PasswordService>();
builder.Services.AddValidatorsFromAssembly(typeof(Program).Assembly);
builder.Services.AddEndpoints(typeof(Program).Assembly);

// --- Erros (RFC 7807) e OpenAPI/Swagger ---
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<ProblemExceptionHandler>();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo { Title = "PromoMind API", Version = "v1" });

    // Cada fatia tem seus próprios Request/Response aninhados. Usa o nome completo como
    // schemaId para evitar colisão entre tipos de mesmo nome curto.
    options.CustomSchemaIds(type => type.FullName?.Replace("+", "."));

    // Tipos de referência não-anuláveis (NRT) viram propriedades obrigatórias no schema: o
    // client gerado fica com campos não-opcionais.
    options.SupportNonNullableReferenceTypes();
});

var app = builder.Build();

// Aplica as migrations pendentes no boot quando PROMOMIND_MIGRATE_ON_START=true (deploy).
// Em dev, `dotnet ef database update` manual.
if (string.Equals(Environment.GetEnvironmentVariable("PROMOMIND_MIGRATE_ON_START"), "true", StringComparison.OrdinalIgnoreCase))
{
    using var scope = app.Services.CreateScope();
    await scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.MigrateAsync();
}

// A primeira conta (ver AdminSeeder). Só roda com o banco migrado: em dev, depois do `database update`.
if (string.Equals(Environment.GetEnvironmentVariable("PROMOMIND_MIGRATE_ON_START"), "true", StringComparison.OrdinalIgnoreCase)
    || app.Environment.IsDevelopment())
{
    try
    {
        await AdminSeeder.SeedAsync(app.Services, app.Configuration, app.Logger);
    }
    catch (Exception ex)
    {
        app.Logger.LogError(ex, "Falha ao criar a conta inicial; seguindo sem ela. O banco já foi migrado?");
    }
}

app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.UseCors("dev");
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/health", () => Results.Ok(new { status = "ok" }))
    .WithName("Health")
    .WithTags("Health")
    .AllowAnonymous();

var v1 = app.MapGroup("/v1");
app.MapEndpoints(v1);

app.Run();

// Permite que o projeto de testes enxergue o ponto de entrada.
public partial class Program;
