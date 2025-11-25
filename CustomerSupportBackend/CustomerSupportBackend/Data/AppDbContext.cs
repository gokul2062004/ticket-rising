using CustomerSupportBackend.Models;
using Microsoft.EntityFrameworkCore;

namespace CustomerSupportBackend.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> opts) : base(opts) { }

        public DbSet<User> Users => Set<User>();
        public DbSet<Ticket> Tickets => Set<Ticket>();
        public DbSet<Comment> Comments => Set<Comment>();
        public DbSet<FileAttachment> FileAttachments => Set<FileAttachment>();
        public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // enums as strings
            modelBuilder.Entity<User>().Property(u => u.Role).HasConversion<string>().IsRequired();
            modelBuilder.Entity<Ticket>().Property(t => t.Status).HasConversion<string>().IsRequired();
            modelBuilder.Entity<Ticket>().Property(t => t.Priority).HasConversion<string>().IsRequired();

            // indexes
            modelBuilder.Entity<User>().HasIndex(u => u.Email).IsUnique();
            modelBuilder.Entity<Ticket>().HasIndex(t => t.Status);

            // avoid multiple cascade paths: restrict comment deletes
            modelBuilder.Entity<Comment>()
                .HasOne(c => c.User)
                .WithMany()
                .HasForeignKey(c => c.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Comment>()
                .HasOne(c => c.Ticket)
                .WithMany()
                .HasForeignKey(c => c.TicketId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
