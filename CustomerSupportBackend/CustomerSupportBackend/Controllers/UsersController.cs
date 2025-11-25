using CustomerSupportBackend.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CustomerSupportBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class UsersController : ControllerBase
    {
        private readonly AppDbContext _db;
        public UsersController(AppDbContext db) { _db = db; }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var users = await _db.Users.Select(u => new { u.UserId, u.Name, u.Email, Role = u.Role.ToString(), u.IsActive }).ToListAsync();
            return Ok(users);
        }

        [HttpPut("{id}/status")]
        public async Task<IActionResult> SetStatus(int id, [FromQuery] bool active)
        {
            var user = await _db.Users.FindAsync(id);
            if (user == null) return NotFound();
            user.IsActive = active;
            await _db.SaveChangesAsync();
            return Ok(new { message = "Updated" });
        }
    }
}
