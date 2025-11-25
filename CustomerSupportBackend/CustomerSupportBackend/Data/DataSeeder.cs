using BCrypt.Net;
using CustomerSupportBackend.Models;
using Microsoft.EntityFrameworkCore;

namespace CustomerSupportBackend.Data
{
    public class DataSeeder
    {
        private readonly AppDbContext _db;
        public DataSeeder(AppDbContext db) { _db = db; }

        public async Task SeedAsync()
        {
            await _db.Database.MigrateAsync();

            if (!await _db.Users.AnyAsync())
            {
                var admin = new User { Name = "Admin", Email = "admin@example.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"), Role = Role.Admin, IsActive = true };
                var agent1 = new User { Name = "Agent One", Email = "agent1@example.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Agent@123"), Role = Role.SupportAgent, IsActive = true };
                var agent2 = new User { Name = "Agent Two", Email = "agent2@example.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Agent@123"), Role = Role.SupportAgent, IsActive = true };
                var customer = new User { Name = "Customer Tom", Email = "tom@example.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Customer@123"), Role = Role.Customer, IsActive = true };

                _db.Users.AddRange(admin, agent1, agent2, customer);
                await _db.SaveChangesAsync();

                _db.Tickets.Add(new Ticket
                {
                    Title = "Sample ticket: login issue",
                    Description = "I cannot login.",
                    Priority = Priority.Medium,
                    Status = TicketStatus.New,
                    CreatedBy = customer.UserId,
                    CreatedDate = DateTime.UtcNow
                });

                await _db.SaveChangesAsync();
            }
        }
    }
}
