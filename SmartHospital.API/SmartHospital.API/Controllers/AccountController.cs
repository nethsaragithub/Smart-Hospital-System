using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartHospital.API.Data;
using SmartHospital.API.DTOs;
using SmartHospital.API.Models;
using System.Security.Claims;

namespace SmartHospital.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AccountController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AccountController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("profile")]
        public async Task<IActionResult> GetProfile()
        {
            var user = await GetCurrentUserAsync();

            if (user == null)
            {
                return Unauthorized(new { message = "Invalid login session." });
            }

            var profile = await BuildProfileDtoAsync(user);
            return Ok(profile);
        }

        [HttpPut("profile")]
        public async Task<IActionResult> UpdateProfile(UpdateProfileDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.FullName) ||
                string.IsNullOrWhiteSpace(dto.Email))
            {
                return BadRequest(new
                {
                    message = "Full name and email are required."
                });
            }

            var user = await GetCurrentUserAsync();

            if (user == null)
            {
                return Unauthorized(new { message = "Invalid login session." });
            }

            var normalizedEmail = dto.Email.Trim();

            var existingUser = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == normalizedEmail && u.UserId != user.UserId);

            if (existingUser != null)
            {
                return BadRequest(new { message = "That email address is already in use." });
            }

            user.FullName = dto.FullName.Trim();
            user.Email = normalizedEmail;
            user.Phone = string.IsNullOrWhiteSpace(dto.Phone) ? null : dto.Phone.Trim();
            user.UpdatedAt = DateTime.Now;

            if (user.Role == "Patient")
            {
                var patient = await _context.Patients.FirstOrDefaultAsync(p => p.UserId == user.UserId);

                if (patient == null)
                {
                    patient = new Patient
                    {
                        UserId = user.UserId,
                        CreatedAt = DateTime.Now
                    };

                    _context.Patients.Add(patient);
                }

                patient.Gender = string.IsNullOrWhiteSpace(dto.Gender) ? null : dto.Gender.Trim();
                patient.DateOfBirth = dto.DateOfBirth;
                patient.BloodGroup = string.IsNullOrWhiteSpace(dto.BloodGroup) ? null : dto.BloodGroup.Trim();
                patient.Address = string.IsNullOrWhiteSpace(dto.Address) ? null : dto.Address.Trim();
                patient.EmergencyContact = string.IsNullOrWhiteSpace(dto.EmergencyContact) ? null : dto.EmergencyContact.Trim();
            }
            else if (user.Role == "Doctor")
            {
                var doctor = await _context.Doctors.FirstOrDefaultAsync(d => d.UserId == user.UserId);

                if (doctor == null)
                {
                    return BadRequest(new { message = "Doctor profile not found." });
                }

                doctor.Specialization = string.IsNullOrWhiteSpace(dto.Specialization)
                    ? doctor.Specialization
                    : dto.Specialization.Trim();
                doctor.Qualification = string.IsNullOrWhiteSpace(dto.Qualification) ? null : dto.Qualification.Trim();
                doctor.ExperienceYears = dto.ExperienceYears;
                doctor.RoomNumber = string.IsNullOrWhiteSpace(dto.RoomNumber) ? null : dto.RoomNumber.Trim();
            }
            else if (user.Role == "Pharmacy")
            {
                var pharmacyStaff = await _context.PharmacyStaff.FirstOrDefaultAsync(p => p.UserId == user.UserId);

                if (pharmacyStaff == null)
                {
                    return BadRequest(new { message = "Pharmacy staff profile not found." });
                }

                pharmacyStaff.BranchName = string.IsNullOrWhiteSpace(dto.BranchName) ? null : dto.BranchName.Trim();
            }

            await _context.SaveChangesAsync();

            var profile = await BuildProfileDtoAsync(user);

            return Ok(new
            {
                message = "Profile updated successfully.",
                profile
            });
        }

        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword(ChangePasswordDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.NewPassword))
            {
                return BadRequest(new { message = "New password is required." });
            }

            if (dto.NewPassword.Trim().Length < 8)
            {
                return BadRequest(new
                {
                    message = "New password must be at least 8 characters long."
                });
            }

            var user = await GetCurrentUserAsync();

            if (user == null)
            {
                return Unauthorized(new { message = "Invalid login session." });
            }

            var currentPasswordProvided = !string.IsNullOrWhiteSpace(dto.CurrentPassword);
            var mustVerifyCurrentPassword = user.Role != "Patient" || currentPasswordProvided;

            if (mustVerifyCurrentPassword)
            {
                if (string.IsNullOrWhiteSpace(dto.CurrentPassword))
                {
                    return BadRequest(new { message = "Current password is required." });
                }

                var isCurrentPasswordValid = VerifyPassword(dto.CurrentPassword, user.PasswordHash);

                if (!isCurrentPasswordValid)
                {
                    return Unauthorized(new { message = "Current password is incorrect." });
                }
            }

            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword.Trim());
            user.UpdatedAt = DateTime.Now;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = mustVerifyCurrentPassword
                    ? "Password changed successfully."
                    : "Password created successfully for your patient account."
            });
        }

        private async Task<User?> GetCurrentUserAsync()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);

            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out var userId))
            {
                return null;
            }

            return await _context.Users.FirstOrDefaultAsync(u => u.UserId == userId);
        }

        private async Task<UserProfileDto> BuildProfileDtoAsync(User user)
        {
            var profile = new UserProfileDto
            {
                UserId = user.UserId,
                FullName = user.FullName,
                Email = user.Email,
                Phone = user.Phone,
                Role = user.Role,
                IsActive = user.IsActive
            };

            if (user.Role == "Patient")
            {
                var patient = await _context.Patients.FirstOrDefaultAsync(p => p.UserId == user.UserId);

                if (patient != null)
                {
                    profile.Gender = patient.Gender;
                    profile.DateOfBirth = patient.DateOfBirth;
                    profile.BloodGroup = patient.BloodGroup;
                    profile.Address = patient.Address;
                    profile.EmergencyContact = patient.EmergencyContact;
                }
            }
            else if (user.Role == "Doctor")
            {
                var doctor = await _context.Doctors.FirstOrDefaultAsync(d => d.UserId == user.UserId);

                if (doctor != null)
                {
                    profile.Specialization = doctor.Specialization;
                    profile.Qualification = doctor.Qualification;
                    profile.ExperienceYears = doctor.ExperienceYears;
                    profile.ConsultationFee = doctor.ConsultationFee;
                    profile.ApprovalStatus = doctor.ApprovalStatus;
                    profile.RoomNumber = doctor.RoomNumber;
                    profile.IsAvailable = doctor.IsAvailable;
                }
            }
            else if (user.Role == "Pharmacy")
            {
                var pharmacyStaff = await _context.PharmacyStaff.FirstOrDefaultAsync(p => p.UserId == user.UserId);

                if (pharmacyStaff != null)
                {
                    profile.StaffNumber = pharmacyStaff.StaffNumber;
                    profile.BranchName = pharmacyStaff.BranchName;
                }
            }

            return profile;
        }

        private static bool VerifyPassword(string plainTextPassword, string storedPasswordHash)
        {
            if (storedPasswordHash.StartsWith("$2"))
            {
                return BCrypt.Net.BCrypt.Verify(plainTextPassword, storedPasswordHash);
            }

            return plainTextPassword == storedPasswordHash;
        }
    }
}
