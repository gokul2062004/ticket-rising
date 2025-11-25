using BCrypt.Net;
using CustomerSupportBackend.Data;
using CustomerSupportBackend.DTOs;
using CustomerSupportBackend.Helpers;
using CustomerSupportBackend.Models;
using Microsoft.EntityFrameworkCore;

namespace CustomerSupportBackend.Services
{
    public class AuthService : IAuthService
    {
        private readonly AppDbContext _db;
        private readonly JwtHelper _jwt;
        public AuthService(AppDbContext db, IConfiguration config)
        {
            _db = db;
            _jwt = new JwtHelper(config);
        }

        public async Task<AuthResultDto> RegisterAsync(RegisterDto dto)
        {
            var email = dto.Email.Trim().ToLower();
            if (await _db.Users.AnyAsync(u => u.Email == email))
                throw new Exception("Email already registered.");

            var user = new User
            {
                Name = dto.Name,
                Email = email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = Enum.Parse<Role>(dto.Role, true),
                IsActive = true
            };

            _db.Users.Add(user);
            await _db.SaveChangesAsync();

            var (token, expires) = _jwt.GenerateToken(user);
            return new AuthResultDto { Token = token, ExpiresAt = expires };
        }

        public async Task<AuthResultDto?> LoginAsync(LoginDto dto)
        {
            var email = dto.Email.Trim().ToLower();
            var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
            if (user == null) return null;
            if (!user.IsActive) throw new Exception("User is deactivated.");

            if (!BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash)) return null;

            var (token, expires) = _jwt.GenerateToken(user);
            return new AuthResultDto { Token = token, ExpiresAt = expires };
        }
    }
}
