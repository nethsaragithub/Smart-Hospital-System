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
    public class AdminDoctorsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AdminDoctorsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/AdminDoctors
        [HttpGet]
        public async Task<IActionResult> GetDoctors()
        {
            var doctors = await (
                from d in _context.Doctors
                join u in _context.Users on d.UserId equals u.UserId
                orderby d.DoctorId descending
                select new DoctorListDto
                {
                    DoctorId = d.DoctorId,
                    UserId = u.UserId,
                    FullName = u.FullName,
                    Email = u.Email,
                    Phone = u.Phone,
                    Specialization = d.Specialization,
                    Qualification = d.Qualification,
                    ExperienceYears = d.ExperienceYears,
                    ConsultationFee = d.ConsultationFee,
                    ApprovalStatus = d.ApprovalStatus,
                    IsAvailable = d.IsAvailable,
                    IsActive = u.IsActive,
                    CreatedAt = d.CreatedAt
                }
            ).ToListAsync();

            return Ok(doctors);
        }

        // GET: api/AdminDoctors/1
        [HttpGet("{doctorId}")]
        public async Task<IActionResult> GetDoctorById(int doctorId)
        {
            var doctor = await (
                from d in _context.Doctors
                join u in _context.Users on d.UserId equals u.UserId
                where d.DoctorId == doctorId
                select new DoctorListDto
                {
                    DoctorId = d.DoctorId,
                    UserId = u.UserId,
                    FullName = u.FullName,
                    Email = u.Email,
                    Phone = u.Phone,
                    Specialization = d.Specialization,
                    Qualification = d.Qualification,
                    ExperienceYears = d.ExperienceYears,
                    ConsultationFee = d.ConsultationFee,
                    ApprovalStatus = d.ApprovalStatus,
                    IsAvailable = d.IsAvailable,
                    IsActive = u.IsActive,
                    CreatedAt = d.CreatedAt
                }
            ).FirstOrDefaultAsync();

            if (doctor == null)
            {
                return NotFound(new { message = "Doctor not found." });
            }

            return Ok(doctor);
        }

        // POST: api/AdminDoctors
        [HttpPost]
        public async Task<IActionResult> CreateDoctor(CreateDoctorDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.FullName) ||
                string.IsNullOrWhiteSpace(dto.Email) ||
                string.IsNullOrWhiteSpace(dto.Password) ||
                string.IsNullOrWhiteSpace(dto.Specialization))
            {
                return BadRequest(new
                {
                    message = "Full name, email, password and specialization are required."
                });
            }

            var existingUser = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == dto.Email);

            if (existingUser != null)
            {
                return BadRequest(new { message = "Email already exists." });
            }

            var allowedStatuses = new[] { "Pending", "Approved", "Rejected" };

            if (!allowedStatuses.Contains(dto.ApprovalStatus))
            {
                return BadRequest(new
                {
                    message = "Invalid approval status. Use Pending, Approved or Rejected."
                });
            }

            var user = new User
            {
                FullName = dto.FullName,
                Email = dto.Email,
                Phone = dto.Phone,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = "Doctor",
                IsActive = true,
                CreatedAt = DateTime.Now
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var doctor = new Doctor
            {
                UserId = user.UserId,
                Specialization = dto.Specialization,
                Qualification = dto.Qualification,
                ExperienceYears = dto.ExperienceYears,
                ConsultationFee = dto.ConsultationFee,
                ApprovalStatus = dto.ApprovalStatus,
                IsAvailable = dto.IsAvailable,
                CreatedAt = DateTime.Now
            };

            _context.Doctors.Add(doctor);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Doctor created successfully.",
                doctor.DoctorId,
                user.UserId,
                user.FullName,
                user.Email
            });
        }

        // PUT: api/AdminDoctors/1
        [HttpPut("{doctorId}")]
        public async Task<IActionResult> UpdateDoctor(int doctorId, UpdateDoctorDto dto)
        {
            var doctor = await _context.Doctors.FindAsync(doctorId);

            if (doctor == null)
            {
                return NotFound(new { message = "Doctor not found." });
            }

            var user = await _context.Users.FindAsync(doctor.UserId);

            if (user == null)
            {
                return NotFound(new { message = "Doctor user account not found." });
            }

            if (string.IsNullOrWhiteSpace(dto.FullName) ||
                string.IsNullOrWhiteSpace(dto.Specialization))
            {
                return BadRequest(new
                {
                    message = "Full name and specialization are required."
                });
            }

            user.FullName = dto.FullName;
            user.Phone = dto.Phone;
            user.UpdatedAt = DateTime.Now;

            doctor.Specialization = dto.Specialization;
            doctor.Qualification = dto.Qualification;
            doctor.ExperienceYears = dto.ExperienceYears;
            doctor.ConsultationFee = dto.ConsultationFee;
            doctor.IsAvailable = dto.IsAvailable;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Doctor updated successfully."
            });
        }

        // PATCH: api/AdminDoctors/1/status
        [HttpPatch("{doctorId}/status")]
        public async Task<IActionResult> UpdateDoctorStatus(int doctorId, DoctorStatusDto dto)
        {
            var doctor = await _context.Doctors.FindAsync(doctorId);

            if (doctor == null)
            {
                return NotFound(new { message = "Doctor not found." });
            }

            var allowedStatuses = new[] { "Pending", "Approved", "Rejected" };

            if (!allowedStatuses.Contains(dto.ApprovalStatus))
            {
                return BadRequest(new
                {
                    message = "Invalid status. Use Pending, Approved or Rejected."
                });
            }

            doctor.ApprovalStatus = dto.ApprovalStatus;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = $"Doctor status changed to {dto.ApprovalStatus}."
            });
        }

        // DELETE: api/AdminDoctors/1
        [HttpDelete("{doctorId}")]
        public async Task<IActionResult> DeactivateDoctor(int doctorId)
        {
            var doctor = await _context.Doctors.FindAsync(doctorId);

            if (doctor == null)
            {
                return NotFound(new { message = "Doctor not found." });
            }

            var user = await _context.Users.FindAsync(doctor.UserId);

            if (user == null)
            {
                return NotFound(new { message = "Doctor user account not found." });
            }

            user.IsActive = false;
            user.UpdatedAt = DateTime.Now;

            doctor.IsAvailable = false;
            doctor.ApprovalStatus = "Rejected";

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Doctor account deactivated successfully."
            });
        }
    }
}