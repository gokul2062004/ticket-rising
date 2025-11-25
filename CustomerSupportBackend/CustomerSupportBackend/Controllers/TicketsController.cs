using CustomerSupportBackend.DTOs;
using CustomerSupportBackend.Models;
using CustomerSupportBackend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using System.Security.Claims;

namespace CustomerSupportBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TicketsController : ControllerBase
    {
        private readonly ITicketService _ticketService;
        private readonly ILogger<TicketsController> _logger;

        public TicketsController(ITicketService ticketService, ILogger<TicketsController> logger)
        {
            _ticketService = ticketService;
            _logger = logger;
        }

        private int CurrentUserId => int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
        private string CurrentUserRole => User.FindFirst(ClaimTypes.Role)!.Value;

        [HttpPost]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> Create([FromBody] TicketCreateDto dto)
        {
            var ticket = new Ticket
            {
                Title = dto.Title,
                Description = dto.Description,
                Priority = Enum.Parse<Priority>(dto.Priority, true),
                CreatedBy = CurrentUserId
            };

            var created = await _ticketService.CreateAsync(ticket);
            return Ok(created);
        }

        [HttpGet]
        public async Task<IActionResult> List()
        {
            var list = await _ticketService.ListForUserAsync(CurrentUserId, CurrentUserRole);
            return Ok(list);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> Get(int id)
        {
            var ticket = await _ticketService.GetByIdAsync(id);
            if (ticket == null) return NotFound();

            if (CurrentUserRole == Role.Admin.ToString()) return Ok(ticket);
            if (CurrentUserRole == Role.SupportAgent.ToString() && ticket.AssignedTo == CurrentUserId) return Ok(ticket);
            if (CurrentUserRole == Role.Customer.ToString() && ticket.CreatedBy == CurrentUserId) return Ok(ticket);

            return Forbid();
        }

        [HttpPut("{id}/assign")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Assign(int id, [FromQuery] int agentId)
        {
            var assigned = await _ticketService.AssignToAgentAsync(id, agentId, CurrentUserId);
            return Ok(assigned);
        }

        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromQuery] string newStatus)
        {
            if (!Enum.TryParse<TicketStatus>(newStatus, true, out var status))
            {
                return BadRequest(new { message = "Invalid status" });
            }

            var ticket = await _ticketService.GetByIdAsync(id);
            if (ticket == null) return NotFound();

            // Authorization checks
            if (CurrentUserRole == Role.SupportAgent.ToString() && ticket.AssignedTo != CurrentUserId) return Forbid();
            if (CurrentUserRole == Role.Customer.ToString())
            {
                // customers may only close their own tickets
                if (status != TicketStatus.Closed || ticket.CreatedBy != CurrentUserId) return Forbid();
            }

            try
            {
                // quick client-side-style guard: if already same status, return BadRequest with friendly message
                if (string.Equals(ticket.Status.ToString(), status.ToString(), StringComparison.OrdinalIgnoreCase))
                {
                    return BadRequest(new { message = $"Invalid transition {ticket.Status} -> {status}" });
                }

                var updated = await _ticketService.UpdateStatusAsync(id, status, CurrentUserId);
                return Ok(updated);
            }
            catch (Exception ex)
            {
                // log and return 400 with message (business rule violation)
                _logger.LogWarning(ex, "Failed to update status for ticket {TicketId}: {Message}", id, ex.Message);
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
