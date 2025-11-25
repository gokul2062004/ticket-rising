using CustomerSupportBackend.Models;

namespace CustomerSupportBackend.Services
{
    public interface ITicketService
    {
        Task<Ticket> CreateAsync(Ticket ticket);
        Task<Ticket?> GetByIdAsync(int id);
        Task<IEnumerable<Ticket>> ListForUserAsync(int userId, string role);
        Task<Ticket> AssignToAgentAsync(int ticketId, int agentId, int performedBy);
        Task<Ticket> UpdateStatusAsync(int ticketId, TicketStatus newStatus, int performedBy);
    }
}
