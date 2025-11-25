namespace CustomerSupportBackend.DTOs
{
    public class TicketCreateDto
    {
        public string Title { get; set; } = default!;
        public string? Description { get; set; }
        public string Priority { get; set; } = "Medium";
    }
}
