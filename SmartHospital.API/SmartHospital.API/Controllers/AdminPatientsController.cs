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
    public class AdminPatientsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AdminPatientsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/AdminPatients
        [HttpGet]
        public async Task<IActionResult> GetPatients()
        {
            var patients = await (
                from p in _context.Patients
                join u in _context.Users on p.UserId equals u.UserId
                orderby p.PatientId descending
                select new PatientListDto
                {
                    PatientId = p.PatientId,
                    UserId = u.UserId,
                    FullName = u.FullName,
                    Email = u.Email,
                    Phone = u.Phone,
                    Gender = p.Gender,
                    DateOfBirth = p.DateOfBirth,
                    BloodGroup = p.BloodGroup,
                    Address = p.Address,
                    EmergencyContact = p.EmergencyContact,
                    MedicalNotes = p.MedicalNotes,
                    IsActive = u.IsActive,
                    CreatedAt = p.CreatedAt
                }
            ).ToListAsync();

            return Ok(patients);
        }

        // GET: api/AdminPatients/1
        [HttpGet("{patientId}")]
        public async Task<IActionResult> GetPatientById(int patientId)
        {
            var patient = await (
                from p in _context.Patients
                join u in _context.Users on p.UserId equals u.UserId
                where p.PatientId == patientId
                select new PatientListDto
                {
                    PatientId = p.PatientId,
                    UserId = u.UserId,
                    FullName = u.FullName,
                    Email = u.Email,
                    Phone = u.Phone,
                    Gender = p.Gender,
                    DateOfBirth = p.DateOfBirth,
                    BloodGroup = p.BloodGroup,
                    Address = p.Address,
                    EmergencyContact = p.EmergencyContact,
                    MedicalNotes = p.MedicalNotes,
                    IsActive = u.IsActive,
                    CreatedAt = p.CreatedAt
                }
            ).FirstOrDefaultAsync();

            if (patient == null)
            {
                return NotFound(new { message = "Patient not found." });
            }

            return Ok(patient);
        }

        // POST: api/AdminPatients
        [HttpPost]
        public async Task<IActionResult> CreatePatient(CreatePatientDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.FullName) ||
                string.IsNullOrWhiteSpace(dto.Email) ||
                string.IsNullOrWhiteSpace(dto.Password))
            {
                return BadRequest(new
                {
                    message = "Full name, email and password are required."
                });
            }

            var existingUser = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == dto.Email);

            if (existingUser != null)
            {
                return BadRequest(new { message = "Email already exists." });
            }

            var user = new User
            {
                FullName = dto.FullName,
                Email = dto.Email,
                Phone = dto.Phone,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = "Patient",
                IsActive = true,
                CreatedAt = DateTime.Now
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var patient = new Patient
            {
                UserId = user.UserId,
                Gender = dto.Gender,
                DateOfBirth = dto.DateOfBirth,
                BloodGroup = dto.BloodGroup,
                Address = dto.Address,
                EmergencyContact = dto.EmergencyContact,
                MedicalNotes = dto.MedicalNotes,
                CreatedAt = DateTime.Now
            };

            _context.Patients.Add(patient);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Patient created successfully.",
                patient.PatientId,
                user.UserId,
                user.FullName,
                user.Email
            });
        }

        // PUT: api/AdminPatients/1
        [HttpPut("{patientId}")]
        public async Task<IActionResult> UpdatePatient(int patientId, UpdatePatientDto dto)
        {
            var patient = await _context.Patients.FindAsync(patientId);

            if (patient == null)
            {
                return NotFound(new { message = "Patient not found." });
            }

            var user = await _context.Users.FindAsync(patient.UserId);

            if (user == null)
            {
                return NotFound(new { message = "Patient user account not found." });
            }

            if (string.IsNullOrWhiteSpace(dto.FullName))
            {
                return BadRequest(new { message = "Full name is required." });
            }

            user.FullName = dto.FullName;
            user.Phone = dto.Phone;
            user.UpdatedAt = DateTime.Now;

            patient.Gender = dto.Gender;
            patient.DateOfBirth = dto.DateOfBirth;
            patient.BloodGroup = dto.BloodGroup;
            patient.Address = dto.Address;
            patient.EmergencyContact = dto.EmergencyContact;
            patient.MedicalNotes = dto.MedicalNotes;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Patient updated successfully."
            });
        }

        // PATCH: api/AdminPatients/1/activate
        [HttpPatch("{patientId}/activate")]
        public async Task<IActionResult> ActivatePatient(int patientId)
        {
            var patient = await _context.Patients.FindAsync(patientId);

            if (patient == null)
            {
                return NotFound(new { message = "Patient not found." });
            }

            var user = await _context.Users.FindAsync(patient.UserId);

            if (user == null)
            {
                return NotFound(new { message = "Patient user account not found." });
            }

            user.IsActive = true;
            user.UpdatedAt = DateTime.Now;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Patient account activated successfully."
            });
        }

        // DELETE: api/AdminPatients/1
        [HttpDelete("{patientId}")]
        public async Task<IActionResult> DeactivatePatient(int patientId)
        {
            var patient = await _context.Patients.FindAsync(patientId);

            if (patient == null)
            {
                return NotFound(new { message = "Patient not found." });
            }

            var user = await _context.Users.FindAsync(patient.UserId);

            if (user == null)
            {
                return NotFound(new { message = "Patient user account not found." });
            }

            user.IsActive = false;
            user.UpdatedAt = DateTime.Now;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Patient account deactivated successfully."
            });
        }
    }
}