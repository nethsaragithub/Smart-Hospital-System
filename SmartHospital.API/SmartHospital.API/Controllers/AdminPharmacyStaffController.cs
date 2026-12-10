using BCrypt.Net;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartHospital.API.Data;
using SmartHospital.API.DTOs;
using SmartHospital.API.Models;

namespace SmartHospital.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AdminPharmacyStaffController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AdminPharmacyStaffController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/AdminPharmacyStaff
        [HttpGet]
        public async Task<IActionResult> GetPharmacyStaff()
        {
            var staffList = await (
                from ps in _context.PharmacyStaff
                join u in _context.Users on ps.UserId equals u.UserId
                orderby ps.PharmacyStaffId descending
                select new PharmacyStaffListDto
                {
                    PharmacyStaffId = ps.PharmacyStaffId,
                    UserId = u.UserId,
                    FullName = u.FullName,
                    Email = u.Email,
                    Phone = u.Phone,
                    StaffNumber = ps.StaffNumber,
                    BranchName = ps.BranchName,
                    IsActive = u.IsActive,
                    CreatedAt = ps.CreatedAt
                }
            ).ToListAsync();

            return Ok(staffList);
        }

        // GET: api/AdminPharmacyStaff/1
        [HttpGet("{pharmacyStaffId}")]
        public async Task<IActionResult> GetPharmacyStaffById(int pharmacyStaffId)
        {
            var staff = await (
                from ps in _context.PharmacyStaff
                join u in _context.Users on ps.UserId equals u.UserId
                where ps.PharmacyStaffId == pharmacyStaffId
                select new PharmacyStaffListDto
                {
                    PharmacyStaffId = ps.PharmacyStaffId,
                    UserId = u.UserId,
                    FullName = u.FullName,
                    Email = u.Email,
                    Phone = u.Phone,
                    StaffNumber = ps.StaffNumber,
                    BranchName = ps.BranchName,
                    IsActive = u.IsActive,
                    CreatedAt = ps.CreatedAt
                }
            ).FirstOrDefaultAsync();

            if (staff == null)
            {
                return NotFound(new { message = "Pharmacy staff not found." });
            }

            return Ok(staff);
        }

        // POST: api/AdminPharmacyStaff
        [HttpPost]
        public async Task<IActionResult> CreatePharmacyStaff(CreatePharmacyStaffDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.FullName) ||
                string.IsNullOrWhiteSpace(dto.Email) ||
                string.IsNullOrWhiteSpace(dto.Password) ||
                string.IsNullOrWhiteSpace(dto.StaffNumber))
            {
                return BadRequest(new
                {
                    message = "Full name, email, password and staff number are required."
                });
            }

            var existingEmail = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == dto.Email);

            if (existingEmail != null)
            {
                return BadRequest(new { message = "Email already exists." });
            }

            var existingStaffNumber = await _context.PharmacyStaff
                .FirstOrDefaultAsync(ps => ps.StaffNumber == dto.StaffNumber);

            if (existingStaffNumber != null)
            {
                return BadRequest(new { message = "Staff number already exists." });
            }

            var user = new User
            {
                FullName = dto.FullName,
                Email = dto.Email,
                Phone = dto.Phone,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = "Pharmacy",
                IsActive = true,
                CreatedAt = DateTime.Now
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var pharmacyStaff = new PharmacyStaff
            {
                UserId = user.UserId,
                StaffNumber = dto.StaffNumber,
                BranchName = dto.BranchName,
                CreatedAt = DateTime.Now
            };

            _context.PharmacyStaff.Add(pharmacyStaff);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Pharmacy staff created successfully.",
                pharmacyStaff.PharmacyStaffId,
                user.UserId,
                user.FullName,
                user.Email,
                pharmacyStaff.StaffNumber
            });
        }

        // PUT: api/AdminPharmacyStaff/1
        [HttpPut("{pharmacyStaffId}")]
        public async Task<IActionResult> UpdatePharmacyStaff(int pharmacyStaffId, UpdatePharmacyStaffDto dto)
        {
            var pharmacyStaff = await _context.PharmacyStaff.FindAsync(pharmacyStaffId);

            if (pharmacyStaff == null)
            {
                return NotFound(new { message = "Pharmacy staff not found." });
            }

            var user = await _context.Users.FindAsync(pharmacyStaff.UserId);

            if (user == null)
            {
                return NotFound(new { message = "Pharmacy user account not found." });
            }

            if (string.IsNullOrWhiteSpace(dto.FullName) ||
                string.IsNullOrWhiteSpace(dto.StaffNumber))
            {
                return BadRequest(new
                {
                    message = "Full name and staff number are required."
                });
            }

            var existingStaffNumber = await _context.PharmacyStaff
                .FirstOrDefaultAsync(ps =>
                    ps.StaffNumber == dto.StaffNumber &&
                    ps.PharmacyStaffId != pharmacyStaffId);

            if (existingStaffNumber != null)
            {
                return BadRequest(new { message = "Staff number already exists." });
            }

            user.FullName = dto.FullName;
            user.Phone = dto.Phone;
            user.UpdatedAt = DateTime.Now;

            pharmacyStaff.StaffNumber = dto.StaffNumber;
            pharmacyStaff.BranchName = dto.BranchName;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Pharmacy staff updated successfully."
            });
        }

        // PATCH: api/AdminPharmacyStaff/1/activate
        [HttpPatch("{pharmacyStaffId}/activate")]
        public async Task<IActionResult> ActivatePharmacyStaff(int pharmacyStaffId)
        {
            var pharmacyStaff = await _context.PharmacyStaff.FindAsync(pharmacyStaffId);

            if (pharmacyStaff == null)
            {
                return NotFound(new { message = "Pharmacy staff not found." });
            }

            var user = await _context.Users.FindAsync(pharmacyStaff.UserId);

            if (user == null)
            {
                return NotFound(new { message = "Pharmacy user account not found." });
            }

            user.IsActive = true;
            user.UpdatedAt = DateTime.Now;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Pharmacy staff account activated successfully."
            });
        }

        // DELETE: api/AdminPharmacyStaff/1
        [HttpDelete("{pharmacyStaffId}")]
        public async Task<IActionResult> DeactivatePharmacyStaff(int pharmacyStaffId)
        {
            var pharmacyStaff = await _context.PharmacyStaff.FindAsync(pharmacyStaffId);

            if (pharmacyStaff == null)
            {
                return NotFound(new { message = "Pharmacy staff not found." });
            }

            var user = await _context.Users.FindAsync(pharmacyStaff.UserId);

            if (user == null)
            {
                return NotFound(new { message = "Pharmacy user account not found." });
            }

            user.IsActive = false;
            user.UpdatedAt = DateTime.Now;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Pharmacy staff account deactivated successfully."
            });
        }
    }
}