using Google.Apis.Auth;
using BCrypt.Net;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartHospital.API.Data;
using SmartHospital.API.DTOs;
using SmartHospital.API.Models;
using SmartHospital.API.Services;

namespace SmartHospital.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ITokenService _tokenService;
        private readonly IConfiguration _configuration;

        public AuthController(
            ApplicationDbContext context,
            ITokenService tokenService,
            IConfiguration configuration)
        {
            _context = context;
            _tokenService = tokenService;
            _configuration = configuration;
        }

        // POST: api/Auth/register
        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.FullName) ||
                string.IsNullOrWhiteSpace(dto.Email) ||
                string.IsNullOrWhiteSpace(dto.Password) ||
                string.IsNullOrWhiteSpace(dto.Role))
            {
                return BadRequest(new
                {
                    message = "Full name, email, password and role are required."
                });
            }

            var allowedRoles = new[] { "Admin", "Doctor", "Patient", "Pharmacy" };

            if (!allowedRoles.Contains(dto.Role))
            {
                return BadRequest(new
                {
                    message = "Invalid role. Use Admin, Doctor, Patient or Pharmacy."
                });
            }

            var existingUser = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == dto.Email);

            if (existingUser != null)
            {
                return BadRequest(new
                {
                    message = "Email already exists."
                });
            }

            var user = new User
            {
                FullName = dto.FullName,
                Email = dto.Email,
                Phone = dto.Phone,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = dto.Role,
                IsActive = true,
                CreatedAt = DateTime.Now
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            if (dto.Role == "Doctor")
            {
                var doctor = new Doctor
                {
                    UserId = user.UserId,
                    Specialization = dto.Specialization ?? "General Physician",
                    Qualification = dto.Qualification,
                    ExperienceYears = dto.ExperienceYears,
                    ConsultationFee = dto.ConsultationFee ?? 0,
                    ApprovalStatus = "Pending",
                    IsAvailable = true,
                    CreatedAt = DateTime.Now
                };

                _context.Doctors.Add(doctor);
            }
            else if (dto.Role == "Patient")
            {
                var patient = new Patient
                {
                    UserId = user.UserId,
                    Gender = dto.Gender,
                    DateOfBirth = dto.DateOfBirth,
                    BloodGroup = dto.BloodGroup,
                    Address = dto.Address,
                    EmergencyContact = dto.EmergencyContact,
                    MedicalNotes = null,
                    CreatedAt = DateTime.Now
                };

                _context.Patients.Add(patient);
            }
            else if (dto.Role == "Pharmacy")
            {
                var pharmacyStaff = new PharmacyStaff
                {
                    UserId = user.UserId,
                    StaffNumber = dto.StaffNumber ?? $"PH{user.UserId:000}",
                    BranchName = dto.BranchName ?? "Main Pharmacy",
                    CreatedAt = DateTime.Now
                };

                _context.PharmacyStaff.Add(pharmacyStaff);
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Registration successful.",
                userId = user.UserId,
                fullName = user.FullName,
                email = user.Email,
                role = user.Role
            });
        }

        // POST: api/Auth/login
        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Email) ||
                string.IsNullOrWhiteSpace(dto.Password))
            {
                return BadRequest(new
                {
                    message = "Email and password are required."
                });
            }

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == dto.Email);

            if (user == null)
            {
                return Unauthorized(new
                {
                    message = "Invalid email or password."
                });
            }

            if (!user.IsActive)
            {
                return Unauthorized(new
                {
                    message = "Your account is inactive. Please contact admin."
                });
            }

            bool isPasswordValid;

            if (user.PasswordHash.StartsWith("$2"))
            {
                isPasswordValid = BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash);
            }
            else
            {
                // For sample users already inserted in SQL script
                isPasswordValid = dto.Password == user.PasswordHash;
            }

            if (!isPasswordValid)
            {
                return Unauthorized(new
                {
                    message = "Invalid email or password."
                });
            }

            return Ok(BuildAuthResponse(user, "Login successful."));
        }

        // POST: api/Auth/google-patient-login
        [HttpPost("google-patient-login")]
        public async Task<IActionResult> GooglePatientLogin(GooglePatientLoginDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Credential))
            {
                return BadRequest(new
                {
                    message = "Google credential is required."
                });
            }

            var googleClientId = _configuration["GoogleAuth:ClientId"];

            if (string.IsNullOrWhiteSpace(googleClientId))
            {
                return StatusCode(StatusCodes.Status500InternalServerError, new
                {
                    message = "Google sign-in is not configured on the server."
                });
            }

            GoogleJsonWebSignature.Payload payload;

            try
            {
                payload = await GoogleJsonWebSignature.ValidateAsync(
                    dto.Credential,
                    new GoogleJsonWebSignature.ValidationSettings
                    {
                        Audience = new[] { googleClientId }
                    });
            }
            catch
            {
                return Unauthorized(new
                {
                    message = "Invalid Google sign-in credential."
                });
            }

            if (!payload.EmailVerified)
            {
                return Unauthorized(new
                {
                    message = "Google email address is not verified."
                });
            }

            if (string.IsNullOrWhiteSpace(payload.Email))
            {
                return Unauthorized(new
                {
                    message = "Google account email is unavailable."
                });
            }

            var normalizedEmail = payload.Email.Trim();

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == normalizedEmail);

            if (user != null && user.Role != "Patient")
            {
                return StatusCode(StatusCodes.Status403Forbidden, new
                {
                    message = "This Google sign-in path is only available for patient accounts."
                });
            }

            if (user != null && !user.IsActive)
            {
                return Unauthorized(new
                {
                    message = "Your patient account is inactive. Please contact admin."
                });
            }

            var isNewAccount = false;

            if (user == null)
            {
                user = new User
                {
                    FullName = payload.Name ?? payload.Email,
                    Email = normalizedEmail,
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword(Guid.NewGuid().ToString("N")),
                    Role = "Patient",
                    IsActive = true,
                    CreatedAt = DateTime.Now
                };

                _context.Users.Add(user);
                await _context.SaveChangesAsync();

                _context.Patients.Add(new Patient
                {
                    UserId = user.UserId,
                    CreatedAt = DateTime.Now
                });

                await _context.SaveChangesAsync();
                isNewAccount = true;
            }
            else
            {
                var patientRecord = await _context.Patients
                    .FirstOrDefaultAsync(p => p.UserId == user.UserId);

                if (patientRecord == null)
                {
                    _context.Patients.Add(new Patient
                    {
                        UserId = user.UserId,
                        CreatedAt = DateTime.Now
                    });
                }

                if (!string.IsNullOrWhiteSpace(payload.Name) &&
                    !string.Equals(user.FullName, payload.Name, StringComparison.Ordinal))
                {
                    user.FullName = payload.Name;
                    user.UpdatedAt = DateTime.Now;
                }

                await _context.SaveChangesAsync();
            }

            var successMessage = isNewAccount
                ? "Google patient login successful. A new patient account was created."
                : "Google patient login successful.";

            return Ok(BuildAuthResponse(user, successMessage, isNewAccount));
        }

        private AuthResponseDto BuildAuthResponse(
            User user,
            string message,
            bool isNewAccount = false)
        {
            var token = _tokenService.CreateToken(user);

            return new AuthResponseDto
            {
                Message = message,
                Token = token,
                UserId = user.UserId,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role,
                IsNewAccount = isNewAccount
            };
        }
    }
}
