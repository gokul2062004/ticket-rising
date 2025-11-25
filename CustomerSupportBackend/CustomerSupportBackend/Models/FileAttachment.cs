using System.ComponentModel.DataAnnotations;

namespace CustomerSupportBackend.Models
{
    public class FileAttachment
    {
        [Key]
        public int FileAttachmentId { get; set; }
        public int? TicketId { get; set; }
        public int? CommentId { get; set; }
        public string? FileName { get; set; }
        public string? FilePath { get; set; }
        public string? ContentType { get; set; }
        public long? Size { get; set; }
        public int? UploadedBy { get; set; }
        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
    }
}
