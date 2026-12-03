namespace PromoMind.Api;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.Entity<User>(e =>
        {
            e.HasIndex(u => u.Username).IsUnique();
            e.Property(u => u.Username).HasMaxLength(64);
            e.Property(u => u.Name).HasMaxLength(120);
        });

        builder.Entity<RefreshToken>(e =>
        {
            e.HasIndex(r => r.TokenHash);
            e.HasIndex(r => r.UserId);
        });
    }
}
