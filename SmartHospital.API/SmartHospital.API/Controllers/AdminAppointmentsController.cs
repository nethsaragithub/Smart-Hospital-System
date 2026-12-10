using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QRCoder;
using SmartHospital.API.Data;
using SmartHospital.API.DTOs;
using SmartHospital.API.Models;
using SmartHospital.API.Services;

namespace SmartHospital.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AdminAppointmentsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IEmailService _emailService;

        public AdminAppointmentsController(
            ApplicationDbContext context,
            IEmailService emailService)
        {
            _context = context;
            _emailService = emailService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllAppointments()
        {
            var appointments = await (
                from a in _context.Appointments
                join p in _context.Patients on a.PatientId equals p.PatientId
                join pu in _context.Users on p.UserId equals pu.UserId
                join d in _context.Doctors on a.DoctorId equals d.DoctorId
                join du in _context.Users on d.UserId equals du.UserId
                orderby a.AppointmentDate descending, a.QueueNumber ascending
                select new AdminAppointmentDto
                {
                    AppointmentId = a.AppointmentId,
                    AppointmentNo = a.AppointmentNo,
                    PatientId = p.PatientId,
                    PatientName = pu.FullName,
                    PatientEmail = pu.Email,
                    PatientPhone = pu.Phone,
                    DoctorId = d.DoctorId,
                    DoctorName = du.FullName,
                    Specialization = d.Specialization,
                    AppointmentDate = a.AppointmentDate,
                    TimeSlot = a.TimeSlot,
                    Symptoms = a.Symptoms,
                    QueueNumber = a.QueueNumber,
                    Status = a.Status,
                    QrCodeValue = a.QrCodeValue,
                    HasPrescription = _context.Prescriptions.Any(pr => pr.AppointmentId == a.AppointmentId),
                    CreatedAt = a.CreatedAt
                }
            ).ToListAsync();

            return Ok(appointments);
        }

        [HttpGet("{appointmentId}")]
        public async Task<IActionResult> GetAppointmentById(int appointmentId)
        {
            var appointment = await (
                from a in _context.Appointments
                join p in _context.Patients on a.PatientId equals p.PatientId
                join pu in _context.Users on p.UserId equals pu.UserId
                join d in _context.Doctors on a.DoctorId equals d.DoctorId
                join du in _context.Users on d.UserId equals du.UserId
                where a.AppointmentId == appointmentId
                select new AdminAppointmentDto
                {
                    AppointmentId = a.AppointmentId,
                    AppointmentNo = a.AppointmentNo,
                    PatientId = p.PatientId,
                    PatientName = pu.FullName,
                    PatientEmail = pu.Email,
                    PatientPhone = pu.Phone,
                    DoctorId = d.DoctorId,
                    DoctorName = du.FullName,
                    Specialization = d.Specialization,
                    AppointmentDate = a.AppointmentDate,
                    TimeSlot = a.TimeSlot,
                    Symptoms = a.Symptoms,
                    QueueNumber = a.QueueNumber,
                    Status = a.Status,
                    QrCodeValue = a.QrCodeValue,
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

        [HttpPatch("{appointmentId}/status")]
        public async Task<IActionResult> UpdateAppointmentStatus(
            int appointmentId,
            UpdateAppointmentStatusDto dto)
        {
            var appointment = await _context.Appointments.FindAsync(appointmentId);

            if (appointment == null)
            {
                return NotFound(new { message = "Appointment not found." });
            }

            var allowedStatuses = new[]
            {
                "Pending",
                "Approved",
                "CheckedIn",
                "Completed",
                "Cancelled"
            };

            if (!allowedStatuses.Contains(dto.Status))
            {
                return BadRequest(new
                {
                    message = "Invalid status. Use Pending, Approved, CheckedIn, Completed or Cancelled."
                });
            }

            var previousStatus = appointment.Status;
            appointment.Status = dto.Status;
            appointment.UpdatedAt = DateTime.Now;

            bool emailSent = false;
            bool notificationCreated = false;
            string responseMessage;

            if (dto.Status == "Approved" && previousStatus != "Approved")
            {
                var approvalResult = await ApproveAppointmentAndNotifyPatient(appointmentId);
                emailSent = approvalResult.EmailSent;
                notificationCreated = approvalResult.NotificationCreated;

                responseMessage = emailSent
                    ? "Appointment approved. The patient was notified in the system and the QR code email was sent."
                    : "Appointment approved. The patient was notified in the system, but the email or QR delivery could not be completed.";
            }
            else if (dto.Status == "Approved")
            {
                responseMessage = "Appointment is already approved.";
            }
            else
            {
                responseMessage = $"Appointment status updated to {dto.Status}.";
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = responseMessage,
                appointment.AppointmentId,
                appointment.AppointmentNo,
                appointment.Status,
                emailSent,
                notificationCreated
            });
        }

        private async Task<(bool EmailSent, bool NotificationCreated)> ApproveAppointmentAndNotifyPatient(int appointmentId)
        {
            var data = await (
                from a in _context.Appointments
                join p in _context.Patients on a.PatientId equals p.PatientId
                join pu in _context.Users on p.UserId equals pu.UserId
                join d in _context.Doctors on a.DoctorId equals d.DoctorId
                join du in _context.Users on d.UserId equals du.UserId
                where a.AppointmentId == appointmentId
                select new
                {
                    Appointment = a,
                    PatientUserId = pu.UserId,
                    PatientName = pu.FullName,
                    PatientEmail = pu.Email,
                    PatientPhone = pu.Phone,
                    DoctorName = du.FullName,
                    DoctorRoom = d.RoomNumber,
                    PatientTown = a.PatientTown,
                    PaymentStatus = a.PaymentStatus
                }
            ).FirstOrDefaultAsync();

            if (data == null)
            {
                return (false, false);
            }

            var appointment = data.Appointment;

            var roomNumber = string.IsNullOrWhiteSpace(data.DoctorRoom)
                ? "Room not assigned"
                : data.DoctorRoom;

            var town = string.IsNullOrWhiteSpace(data.PatientTown)
                ? "-"
                : data.PatientTown;

            var qrText =
                $"Appointment No: {appointment.AppointmentNo} | " +
                $"Patient: {data.PatientName} | " +
                $"Phone: {data.PatientPhone} | " +
                $"Town: {town} | " +
                $"Doctor: {data.DoctorName} | " +
                $"Room: {roomNumber} | " +
                $"Date: {appointment.AppointmentDate:yyyy-MM-dd} | " +
                $"Time: {appointment.TimeSlot} | " +
                $"Queue No: {appointment.QueueNumber} | " +
                $"Payment Status: {appointment.PaymentStatus}";

            appointment.QrCodeValue = qrText;

            _context.Notifications.Add(new Notification
            {
                UserId = data.PatientUserId,
                Title = "Appointment Approved",
                Message = $"Your appointment {appointment.AppointmentNo} with {data.DoctorName} on {appointment.AppointmentDate:yyyy-MM-dd} at {appointment.TimeSlot} has been approved.",
                NotificationType = "AppointmentApproved",
                IsRead = false,
                CreatedAt = DateTime.Now
            });

            var qrBytes = GenerateQrCodeBytes(qrText);

            var emailSent = await _emailService.SendAppointmentApprovalEmailAsync(
                data.PatientEmail,
                data.PatientName,
                appointment.AppointmentNo,
                data.DoctorName,
                roomNumber,
                appointment.AppointmentDate,
                appointment.TimeSlot,
                data.PatientPhone ?? "-",
                town,
                appointment.PaymentStatus,
                qrText,
                qrBytes
            );

            return (emailSent, true);
        }

        private byte[] GenerateQrCodeBytes(string qrText)
        {
            using var qrGenerator = new QRCodeGenerator();
            using var qrCodeData = qrGenerator.CreateQrCode(qrText, QRCodeGenerator.ECCLevel.Q);

            var pngQrCode = new PngByteQRCode(qrCodeData);
            return pngQrCode.GetGraphic(20);
        }
    }
}
