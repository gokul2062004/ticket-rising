using System.ComponentModel.DataAnnotations;

namespace CustomerSupportBackend.Models
{
    public class AuditLog
    {
        [Key]
        public int AuditId { get; set; }
        public string? Action { get; set; }
        public string? Entity { get; set; }
        public string? EntityId { get; set; }
        public int? PerformedBy { get; set; }
        public string? PerformedRole { get; set; }
        public string? Details { get; set; }
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    }
}
