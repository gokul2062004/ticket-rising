using CustomerSupportBackend.Data;
using CustomerSupportBackend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CustomerSupportBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CommentsController : ControllerBase
    {
        private readonly AppDbContext _db;
        public CommentsController(AppDbContext db) { _db = db; }

        private int CurrentUserId => int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
        private string CurrentUserRole => User.FindFirst(ClaimTypes.Role)!.Value;

        [HttpPost]
        public async Task<IActionResult> Add([FromBody] CommentCreateDto dto)
        {
            var ticket = await _db.Tickets.FindAsync(dto.TicketId);
            if (ticket == null) return NotFound();

            if (CurrentUserRole == Role.Customer.ToString() && ticket.CreatedBy != CurrentUserId) return Forbid();
            if (CurrentUserRole == Role.SupportAgent.ToString() && ticket.AssignedTo != CurrentUserId) return Forbid();

            var comment = new Comment { TicketId = dto.TicketId, UserId = CurrentUserId, Message = dto.Message };
            _db.Comments.Add(comment);
            await _db.SaveChangesAsync();
            return Ok(comment);
        }

        [HttpGet("{ticketId}")]
        public async Task<IActionResult> List(int ticketId)
        {
            var comments = await _db.Comments.Where(c => c.TicketId == ticketId)
                .Include(c => c.User)
                .OrderBy(c => c.CreatedDate)
                .Select(c => new { c.CommentId, c.Message, c.UserId, Author = c.User!.Name, c.CreatedDate })
                .ToListAsync();
            return Ok(comments);
        }
    }

    public class CommentCreateDto
    {
        public int TicketId { get; set; }
        public string Message { get; set; } = default!;
    }
}
