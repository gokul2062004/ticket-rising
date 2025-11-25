namespace CustomerSupportBackend.Models
{
    public enum Role { Admin, SupportAgent, Customer }
    public enum TicketStatus { New, Assigned, InProgress, Resolved, Closed }
    public enum Priority { Low, Medium, High }
}
