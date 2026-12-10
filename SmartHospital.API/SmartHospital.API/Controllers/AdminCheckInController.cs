using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartHospital.API.Data;
using SmartHospital.API.DTOs;
using System.Text.RegularExpressions;

namespace SmartHospital.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminCheckInController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AdminCheckInController(ApplicationDbContext context)
        {
            _context = context;
        }

        // POST: api/AdminCheckIn/search
        [HttpPost("search")]
        public async Task<IActionResult> SearchAppointment(CheckInSearchDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.QrTextOrAppointmentNo))
            {
                return BadRequest(new { message = "QR text or appointment number is required." });
            }

            var appointmentNo = ExtractAppointmentNo(dto.QrTextOrAppointmentNo);

            var appointment = await (
                from a in _context.Appointments
                join p in _context.Patients on a.PatientId equals p.PatientId
                join pu in _context.Users on p.UserId equals pu.UserId
                join d in _context.Doctors on a.DoctorId equals d.DoctorId
                join du in _context.Users on d.UserId equals du.UserId
                where a.AppointmentNo == appointmentNo
                select new CheckInDetailsDto
                {
                    AppointmentId = a.AppointmentId,
                    AppointmentNo = a.AppointmentNo,
                    PatientName = pu.FullName,
                    PatientEmail = pu.Email,
                    PatientPhone = pu.Phone,
                    PatientAge = a.PatientAge,
                    PatientTown = a.PatientTown,
                    DoctorName = du.FullName,
                    Specialization = d.Specialization,
                    RoomNumber = d.RoomNumber,
                    AppointmentDate = a.AppointmentDate,
                    TimeSlot = a.TimeSlot,
                    QueueNumber = a.QueueNumber,
                    Status = a.Status,
                    PaymentMethod = a.PaymentMethod,
                    PaymentStatus = a.PaymentStatus,
                    Symptoms = a.Symptoms
                }
            ).FirstOrDefaultAsync();

            if (appointment == null)
            {
                return NotFound(new { message = "Appointment not found." });
            }

            return Ok(appointment);
        }

        // PATCH: api/AdminCheckIn/5/check-in
        [HttpPatch("{appointmentId}/check-in")]
        public async Task<IActionResult> CheckInPatient(int appointmentId, CheckInUpdateDto dto)
        {
            var appointment = await _context.Appointments.FindAsync(appointmentId);

            if (appointment == null)
            {
                return NotFound(new { message = "Appointment not found." });
            }

            if (appointment.Status == "Pending")
            {
                return BadRequest(new { message = "Appointment is still pending. Admin must approve first." });
            }

            if (appointment.Status == "Cancelled")
            {
                return BadRequest(new { message = "Cancelled appointment cannot be checked in." });
            }

            if (appointment.Status == "Completed")
            {
                return BadRequest(new { message = "Completed appointment cannot be checked in again." });
            }

            appointment.PaymentStatus = dto.PaymentStatus;
            appointment.PaymentMethod = dto.PaymentMethod ?? appointment.PaymentMethod;
            appointment.Status = "CheckedIn";
            appointment.UpdatedAt = DateTime.Now;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Patient checked in successfully.",
                appointment.AppointmentId,
                appointment.AppointmentNo,
                appointment.Status,
                appointment.PaymentStatus
            });
        }

        private string ExtractAppointmentNo(string input)
        {
            var match = Regex.Match(input, @"APP-[A-Za-z0-9\-]+");

            if (match.Success)
            {
                return match.Value.Trim();
            }

            return input.Trim();
        }
    }
}