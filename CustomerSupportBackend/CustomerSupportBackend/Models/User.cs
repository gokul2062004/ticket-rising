using System.ComponentModel.DataAnnotations;

namespace CustomerSupportBackend.Models
{
    public class User
    {
        [Key]
        public int UserId { get; set; }
        [Required, MaxLength(150)]
        public string Name { get; set; } = default!;
        [Required, MaxLength(200)]
        public string Email { get; set; } = default!;
        [Required]
        public string PasswordHash { get; set; } = default!;
        [Required]
        public Role Role { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
