using CustomerSupportBackend.DTOs;

namespace CustomerSupportBackend.Services
{
    public interface IAuthService
    {
        Task<AuthResultDto> RegisterAsync(RegisterDto dto);
        Task<AuthResultDto?> LoginAsync(LoginDto dto);
    }
}
