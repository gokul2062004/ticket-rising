using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CustomerSupportBackend.Models
{
    public class Ticket
    {
        [Key]
        public int TicketId { get; set; }
        [Required, MaxLength(250)]
        public string Title { get; set; } = default!;
        public string? Description { get; set; }
        public Priority Priority { get; set; } = Priority.Medium;
        public TicketStatus Status { get; set; } = TicketStatus.New;
        [Required]
        public int CreatedBy { get; set; }
        [ForeignKey("CreatedBy")]
        public User? Creator { get; set; }
        public int? AssignedTo { get; set; }
        [ForeignKey("AssignedTo")]
        public User? Assignee { get; set; }
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public DateTime? LastUpdatedAt { get; set; }
    }
}
