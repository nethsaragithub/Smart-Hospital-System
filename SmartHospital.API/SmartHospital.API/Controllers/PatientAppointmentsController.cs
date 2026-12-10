using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QRCoder;
using SmartHospital.API.Data;
using SmartHospital.API.DTOs;
using SmartHospital.API.Models;
using System.Security.Claims;

namespace SmartHospital.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Patient")]
    public class PatientAppointmentsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PatientAppointmentsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/PatientAppointments/doctors
        [HttpGet("doctors")]
        public async Task<IActionResult> GetApprovedDoctors()
        {
            var doctors = await (
                from d in _context.Doctors
                join u in _context.Users on d.UserId equals u.UserId
                where d.ApprovalStatus == "Approved"
                      && d.IsAvailable == true
                      && u.IsActive == true
                orderby u.FullName
                select new AvailableDoctorDto
                {
                    DoctorId = d.DoctorId,
                    DoctorName = u.FullName,
                    Email = u.Email,
                    Phone = u.Phone,
                    Specialization = d.Specialization,
                    Qualification = d.Qualification,
                    ExperienceYears = d.ExperienceYears,
                    ConsultationFee = d.ConsultationFee
                }
            ).ToListAsync();

            return Ok(doctors);
        }

        // POST: api/PatientAppointments/book
        [HttpPost("book")]
        public async Task<IActionResult> BookAppointment(BookAppointmentDto dto)
        {
            if (dto.DoctorId <= 0 ||
                dto.AppointmentDate == default ||
                string.IsNullOrWhiteSpace(dto.TimeSlot))
            {
                return BadRequest(new
                {
                    message = "Doctor, appointment date and time slot are required."
                });
            }

            var userId = GetLoggedInUserId();

            if (userId == null)
            {
                return Unauthorized(new { message = "Invalid login session." });
            }

            var patient = await _context.Patients
                .FirstOrDefaultAsync(p => p.UserId == userId.Value);

            if (patient == null)
            {
                return BadRequest(new { message = "Patient profile not found." });
            }

            var doctor = await _context.Doctors.FindAsync(dto.DoctorId);

            if (doctor == null)
            {
                return NotFound(new { message = "Doctor not found." });
            }

            if (doctor.ApprovalStatus != "Approved" || !doctor.IsAvailable)
            {
                return BadRequest(new
                {
                    message = "This doctor is not available for appointments."
                });
            }

            var appointmentDateOnly = dto.AppointmentDate.Date;

            var alreadyBooked = await _context.Appointments.AnyAsync(a =>
                a.PatientId == patient.PatientId &&
                a.DoctorId == dto.DoctorId &&
                a.AppointmentDate == appointmentDateOnly &&
                a.TimeSlot == dto.TimeSlot &&
                a.Status != "Cancelled");

            if (alreadyBooked)
            {
                return BadRequest(new
                {
                    message = "You have already booked this doctor for the selected date and time."
                });
            }

            var queueNumber = await _context.Appointments
                .Where(a => a.DoctorId == dto.DoctorId &&
                            a.AppointmentDate == appointmentDateOnly &&
                            a.Status != "Cancelled")
                .CountAsync() + 1;

            var appointmentNo = GenerateAppointmentNo();

            var doctorUser = await _context.Users.FindAsync(doctor.UserId);
            var patientUser = await _context.Users.FindAsync(patient.UserId);

            var qrValue =
                $"Appointment No: {appointmentNo} | " +
                $"Patient: {patientUser?.FullName} | " +
                $"Doctor: {doctorUser?.FullName} | " +
                $"Date: {appointmentDateOnly:yyyy-MM-dd} | " +
                $"Time: {dto.TimeSlot} | " +
                $"Queue No: {queueNumber}";

            var appointment = new Appointment
            {
                AppointmentNo = appointmentNo,
                PatientId = patient.PatientId,
                DoctorId = dto.DoctorId,
                AppointmentDate = appointmentDateOnly,
                TimeSlot = dto.TimeSlot,
                Symptoms = dto.Symptoms,
                QueueNumber = queueNumber,
                Status = "Pending",
                QrCodeValue = null,
                PatientAge = dto.PatientAge,
                PatientTown = dto.PatientTown,
                PaymentMethod = dto.PaymentMethod ?? "Cash at Hospital",
                PaymentStatus = "Pending",
                CreatedAt = DateTime.Now
            };

            _context.Appointments.Add(appointment);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Appointment request submitted successfully. Please wait for admin approval.",
                appointment.AppointmentId,
                appointment.AppointmentNo,
                appointment.QueueNumber,
                appointment.Status
            });
        }

        // GET: api/PatientAppointments/my-appointments
        [HttpGet("my-appointments")]
        public async Task<IActionResult> GetMyAppointments()
        {
            var userId = GetLoggedInUserId();

            if (userId == null)
            {
                return Unauthorized(new { message = "Invalid login session." });
            }

            var patient = await _context.Patients
                .FirstOrDefaultAsync(p => p.UserId == userId.Value);

            if (patient == null)
            {
                return BadRequest(new { message = "Patient profile not found." });
            }

            var appointments = await (
                from a in _context.Appointments
                join d in _context.Doctors on a.DoctorId equals d.DoctorId
                join du in _context.Users on d.UserId equals du.UserId
                where a.PatientId == patient.PatientId
                orderby a.AppointmentDate descending, a.AppointmentId descending
                select new PatientAppointmentDto
                {
                    AppointmentId = a.AppointmentId,
                    AppointmentNo = a.AppointmentNo,
                    DoctorName = du.FullName,
                    Specialization = d.Specialization,
                    AppointmentDate = a.AppointmentDate,
                    TimeSlot = a.TimeSlot,
                    Symptoms = a.Symptoms,
                    QueueNumber = a.QueueNumber,
                    Status = a.Status,
                    QrCodeValue = a.QrCodeValue,
                    CreatedAt = a.CreatedAt
                }
            ).ToListAsync();

            foreach (var item in appointments)
            {
                if (!string.IsNullOrWhiteSpace(item.QrCodeValue))
                {
                    item.QrCodeBase64 = GenerateQrCodeBase64(item.QrCodeValue);
                }
                else
                {
                    item.QrCodeBase64 = null;
                }
            }

            return Ok(appointments);
        }

        // GET: api/PatientAppointments/{appointmentId}/qr
        [HttpGet("{appointmentId}/qr")]
        public async Task<IActionResult> GetAppointmentQr(int appointmentId)
        {
            var appointment = await _context.Appointments
                .FirstOrDefaultAsync(a => a.AppointmentId == appointmentId);

            if (appointment == null)
            {
                return NotFound(new { message = "Appointment not found." });
            }

            return Ok(new
            {
                appointment.AppointmentId,
                appointment.AppointmentNo,
                appointment.QrCodeValue,
                qrCodeBase64 = GenerateQrCodeBase64(appointment.QrCodeValue)
            });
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

        private string GenerateAppointmentNo()
        {
            return "APP-" + DateTime.Now.ToString("yyyyMMddHHmmssfff");
        }

        private string GenerateQrCodeBase64(string? qrText)
        {
            if (string.IsNullOrWhiteSpace(qrText))
            {
                qrText = "No QR data";
            }

            using var qrGenerator = new QRCodeGenerator();
            using var qrCodeData = qrGenerator.CreateQrCode(qrText, QRCodeGenerator.ECCLevel.Q);

            var pngQrCode = new PngByteQRCode(qrCodeData);
            var qrCodeBytes = pngQrCode.GetGraphic(20);

            return "data:image/png;base64," + Convert.ToBase64String(qrCodeBytes);
        }
    }
}