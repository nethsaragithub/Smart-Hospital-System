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
    [Authorize(Roles = "Doctor")]
    public class DoctorAppointmentsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DoctorAppointmentsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/DoctorAppointments/my-appointments
        [HttpGet("my-appointments")]
        public async Task<IActionResult> GetMyAppointments()
        {
            var userId = GetLoggedInUserId();

            if (userId == null)
            {
                return Unauthorized(new { message = "Invalid login session." });
            }

            var doctor = await _context.Doctors
                .FirstOrDefaultAsync(d => d.UserId == userId.Value);

            if (doctor == null)
            {
                return BadRequest(new { message = "Doctor profile not found." });
            }

            var appointments = await (
                from a in _context.Appointments
                join p in _context.Patients on a.PatientId equals p.PatientId
                join pu in _context.Users on p.UserId equals pu.UserId
                where a.DoctorId == doctor.DoctorId
                orderby a.AppointmentDate descending, a.QueueNumber ascending
                select new DoctorAppointmentDto
                {
                    AppointmentId = a.AppointmentId,
                    AppointmentNo = a.AppointmentNo,
                    PatientId = p.PatientId,
                    PatientName = pu.FullName,
                    PatientEmail = pu.Email,
                    PatientPhone = pu.Phone,
                    Gender = p.Gender,
                    DateOfBirth = p.DateOfBirth,
                    BloodGroup = p.BloodGroup,
                    MedicalNotes = p.MedicalNotes,
                    AppointmentDate = a.AppointmentDate,
                    TimeSlot = a.TimeSlot,
                    Symptoms = a.Symptoms,
                    QueueNumber = a.QueueNumber,
                    Status = a.Status,
                    HasPrescription = _context.Prescriptions.Any(pr => pr.AppointmentId == a.AppointmentId),
                    CreatedAt = a.CreatedAt
                }
            ).ToListAsync();

            return Ok(appointments);
        }

        // GET: api/DoctorAppointments/5
        [HttpGet("{appointmentId}")]
        public async Task<IActionResult> GetAppointmentById(int appointmentId)
        {
            var userId = GetLoggedInUserId();

            if (userId == null)
            {
                return Unauthorized(new { message = "Invalid login session." });
            }

            var doctor = await _context.Doctors
                .FirstOrDefaultAsync(d => d.UserId == userId.Value);

            if (doctor == null)
            {
                return BadRequest(new { message = "Doctor profile not found." });
            }

            var appointment = await (
                from a in _context.Appointments
                join p in _context.Patients on a.PatientId equals p.PatientId
                join pu in _context.Users on p.UserId equals pu.UserId
                where a.AppointmentId == appointmentId && a.DoctorId == doctor.DoctorId
                select new DoctorAppointmentDto
                {
                    AppointmentId = a.AppointmentId,
                    AppointmentNo = a.AppointmentNo,
                    PatientId = p.PatientId,
                    PatientName = pu.FullName,
                    PatientEmail = pu.Email,
                    PatientPhone = pu.Phone,
                    Gender = p.Gender,
                    DateOfBirth = p.DateOfBirth,
                    BloodGroup = p.BloodGroup,
                    MedicalNotes = p.MedicalNotes,
                    AppointmentDate = a.AppointmentDate,
                    TimeSlot = a.TimeSlot,
                    Symptoms = a.Symptoms,
                    QueueNumber = a.QueueNumber,
                    Status = a.Status,
                    HasPrescription = _context.Prescriptions.Any(pr => pr.AppointmentId == a.AppointmentId),
                    CreatedAt = a.CreatedAt
                }
            ).FirstOrDefaultAsync();

            if (appointment == null)
            {
                return NotFound(new { message = "Appointment not found." });
            }

            return Ok(appointment);
        }

        // POST: api/DoctorAppointments/5/prescription
        [HttpPost("{appointmentId}/prescription")]
        public async Task<IActionResult> CreatePrescription(int appointmentId, CreatePrescriptionDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.DiagnosisNotes))
            {
                return BadRequest(new { message = "Diagnosis notes are required." });
            }

            if (dto.Items == null || dto.Items.Count == 0)
            {
                return BadRequest(new { message = "At least one medicine item is required." });
            }

            var userId = GetLoggedInUserId();

            if (userId == null)
            {
                return Unauthorized(new { message = "Invalid login session." });
            }

            var doctor = await _context.Doctors
                .FirstOrDefaultAsync(d => d.UserId == userId.Value);

            if (doctor == null)
            {
                return BadRequest(new { message = "Doctor profile not found." });
            }

            var appointment = await _context.Appointments
                .FirstOrDefaultAsync(a =>
                    a.AppointmentId == appointmentId &&
                    a.DoctorId == doctor.DoctorId);

            if (appointment == null)
            {
                return NotFound(new { message = "Appointment not found for this doctor." });
            }

            var existingPrescription = await _context.Prescriptions
                .FirstOrDefaultAsync(p => p.AppointmentId == appointmentId);

            if (existingPrescription != null)
            {
                return BadRequest(new { message = "Prescription already created for this appointment." });
            }

            var prescription = new Prescription
            {
                AppointmentId = appointment.AppointmentId,
                DoctorId = doctor.DoctorId,
                PatientId = appointment.PatientId,
                DiagnosisNotes = dto.DiagnosisNotes,
                Advice = dto.Advice,
                Status = "SentToPharmacy",
                CreatedAt = DateTime.Now,
                SentToPharmacyAt = DateTime.Now
            };

            _context.Prescriptions.Add(prescription);
            await _context.SaveChangesAsync();

            foreach (var item in dto.Items)
            {
                if (string.IsNullOrWhiteSpace(item.MedicineName))
                {
                    continue;
                }

                var prescriptionItem = new PrescriptionItem
                {
                    PrescriptionId = prescription.PrescriptionId,
                    MedicineName = item.MedicineName,
                    Dosage = item.Dosage,
                    Frequency = item.Frequency,
                    Duration = item.Duration,
                    Instructions = item.Instructions
                };

                _context.PrescriptionItems.Add(prescriptionItem);
            }

            appointment.Status = "Completed";
            appointment.UpdatedAt = DateTime.Now;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "E-Prescription created and sent to pharmacy successfully.",
                prescription.PrescriptionId,
                appointment.AppointmentId,
                appointment.AppointmentNo,
                appointment.Status
            });
        }
        // PATCH: api/DoctorAppointments/5/mark-present
        [HttpPatch("{appointmentId}/mark-present")]
        public async Task<IActionResult> MarkPatientAsPresent(int appointmentId)
        {
            var userId = GetLoggedInUserId();

            if (userId == null)
            {
                return Unauthorized(new { message = "Invalid login session." });
            }

            var doctor = await _context.Doctors
                .FirstOrDefaultAsync(d => d.UserId == userId.Value);

            if (doctor == null)
            {
                return BadRequest(new { message = "Doctor profile not found." });
            }

            var appointment = await _context.Appointments
                .FirstOrDefaultAsync(a =>
                    a.AppointmentId == appointmentId &&
                    a.DoctorId == doctor.DoctorId);

            if (appointment == null)
            {
                return NotFound(new { message = "Appointment not found for this doctor." });
            }

            if (appointment.Status == "Pending")
            {
                return BadRequest(new { message = "Appointment is still pending admin approval." });
            }

            if (appointment.Status == "Cancelled")
            {
                return BadRequest(new { message = "Cancelled appointment cannot be marked as present." });
            }

            if (appointment.Status == "Completed")
            {
                return BadRequest(new { message = "Completed appointment cannot be changed." });
            }

            appointment.Status = "CheckedIn";
            appointment.UpdatedAt = DateTime.Now;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Patient marked as present.",
                appointment.AppointmentId,
                appointment.AppointmentNo,
                appointment.Status
            });
        }

        // GET: api/DoctorAppointments/5/prescription
        [HttpGet("{appointmentId}/prescription")]
        public async Task<IActionResult> GetPrescriptionByAppointment(int appointmentId)
        {
            var userId = GetLoggedInUserId();

            if (userId == null)
            {
                return Unauthorized(new { message = "Invalid login session." });
            }

            var doctor = await _context.Doctors
                .FirstOrDefaultAsync(d => d.UserId == userId.Value);

            if (doctor == null)
            {
                return BadRequest(new { message = "Doctor profile not found." });
            }

            var prescription = await (
                from pr in _context.Prescriptions
                join a in _context.Appointments on pr.AppointmentId equals a.AppointmentId
                join p in _context.Patients on pr.PatientId equals p.PatientId
                join pu in _context.Users on p.UserId equals pu.UserId
                join d in _context.Doctors on pr.DoctorId equals d.DoctorId
                join du in _context.Users on d.UserId equals du.UserId
                where pr.AppointmentId == appointmentId && pr.DoctorId == doctor.DoctorId
                select new PrescriptionViewDto
                {
                    PrescriptionId = pr.PrescriptionId,
                    AppointmentNo = a.AppointmentNo,
                    PatientName = pu.FullName,
                    DoctorName = du.FullName,
                    DiagnosisNotes = pr.DiagnosisNotes,
                    Advice = pr.Advice,
                    Status = pr.Status,
                    CreatedAt = pr.CreatedAt
                }
            ).FirstOrDefaultAsync();

            if (prescription == null)
            {
                return NotFound(new { message = "Prescription not found." });
            }

            prescription.Items = await _context.PrescriptionItems
                .Where(i => i.PrescriptionId == prescription.PrescriptionId)
                .Select(i => new CreatePrescriptionItemDto
                {
                    MedicineName = i.MedicineName,
                    Dosage = i.Dosage,
                    Frequency = i.Frequency,
                    Duration = i.Duration,
                    Instructions = i.Instructions
                })
                .ToListAsync();

            return Ok(prescription);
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