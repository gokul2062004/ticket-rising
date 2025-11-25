using CustomerSupportBackend.Data;
using CustomerSupportBackend.Models;
using Microsoft.EntityFrameworkCore;

namespace CustomerSupportBackend.Services
{
    public class TicketService : ITicketService
    {
        private readonly AppDbContext _db;
        public TicketService(AppDbContext db) { _db = db; }

        public async Task<Ticket> CreateAsync(Ticket ticket)
        {
            ticket.CreatedDate = DateTime.UtcNow;
            ticket.Status = TicketStatus.New;
            _db.Tickets.Add(ticket);
            await _db.SaveChangesAsync();
            return ticket;
        }

        public async Task<Ticket?> GetByIdAsync(int id)
        {
            return await _db.Tickets.Include(t => t.Creator).Include(t => t.Assignee).FirstOrDefaultAsync(t => t.TicketId == id);
        }

        public async Task<IEnumerable<Ticket>> ListForUserAsync(int userId, string role)
        {
            if (role == Role.Admin.ToString())
                return await _db.Tickets.Include(t => t.Creator).Include(t => t.Assignee).ToListAsync();

            if (role == Role.SupportAgent.ToString())
                return await _db.Tickets.Where(t => t.AssignedTo == userId).Include(t => t.Creator).ToListAsync();

            return await _db.Tickets.Where(t => t.CreatedBy == userId).Include(t => t.Assignee).ToListAsync();
        }

        public async Task<Ticket> AssignToAgentAsync(int ticketId, int agentId, int performedBy)
        {
            var ticket = await _db.Tickets.FindAsync(ticketId) ?? throw new Exception("Ticket not found.");
            ticket.AssignedTo = agentId;
            ticket.Status = TicketStatus.Assigned;
            ticket.LastUpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            _db.AuditLogs.Add(new AuditLog { Action = "AssignTicket", Entity = "Ticket", EntityId = ticketId.ToString(), PerformedBy = performedBy, PerformedRole = Role.Admin.ToString(), Details = $"Assigned to {agentId}", Timestamp = DateTime.UtcNow });
            await _db.SaveChangesAsync();

            return ticket;
        }

        public async Task<Ticket> UpdateStatusAsync(int ticketId, TicketStatus newStatus, int performedBy)
        {
            var ticket = await _db.Tickets.FindAsync(ticketId) ?? throw new Exception("Ticket not found.");
            if (!IsTransitionAllowed(ticket.Status, newStatus)) throw new Exception($"Invalid transition {ticket.Status} -> {newStatus}");
            ticket.Status = newStatus;
            ticket.LastUpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            _db.AuditLogs.Add(new AuditLog { Action = "UpdateStatus", Entity = "Ticket", EntityId = ticketId.ToString(), PerformedBy = performedBy, Details = $"Status to {newStatus}", Timestamp = DateTime.UtcNow });
            await _db.SaveChangesAsync();

            return ticket;
        }

        private bool IsTransitionAllowed(TicketStatus current, TicketStatus next)
        {
            return current switch
            {
                TicketStatus.New => next == TicketStatus.Assigned,
                TicketStatus.Assigned => next == TicketStatus.InProgress || next == TicketStatus.Resolved,
                TicketStatus.InProgress => next == TicketStatus.Resolved,
                TicketStatus.Resolved => next == TicketStatus.Closed || next == TicketStatus.InProgress,
                TicketStatus.Closed => false,
                _ => false
            };
        }
    }
}
