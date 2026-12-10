using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartHospital.API.Data;
using System.Security.Claims;

namespace SmartHospital.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Patient")]
    public class PatientNotificationsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PatientNotificationsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/PatientNotifications/my
        [HttpGet("my")]
        public async Task<IActionResult> GetMyNotifications()
        {
            var userId = GetLoggedInUserId();

            if (userId == null)
            {
                return Unauthorized(new { message = "Invalid login session." });
            }

            var notifications = await _context.Notifications
                .Where(n => n.UserId == userId.Value)
                .OrderByDescending(n => n.CreatedAt)
                .Select(n => new
                {
                    n.NotificationId,
                    n.Title,
                    n.Message,
                    n.NotificationType,
                    n.IsRead,
                    n.CreatedAt
                })
                .ToListAsync();

            return Ok(notifications);
        }

        // PATCH: api/PatientNotifications/5/read
        [HttpPatch("{notificationId}/read")]
        public async Task<IActionResult> MarkAsRead(int notificationId)
        {
            var userId = GetLoggedInUserId();

            if (userId == null)
            {
                return Unauthorized(new { message = "Invalid login session." });
            }

            var notification = await _context.Notifications
                .FirstOrDefaultAsync(n =>
                    n.NotificationId == notificationId &&
                    n.UserId == userId.Value);

            if (notification == null)
            {
                return NotFound(new { message = "Notification not found." });
            }

            notification.IsRead = true;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Notification marked as read." });
        }

        private int? GetLoggedInUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim == null)
            {
                return null;
            }

            return int.Parse(userIdClaim.Value);
        }
    }
}