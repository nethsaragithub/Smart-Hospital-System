using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartHospital.API.Data;

namespace SmartHospital.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AdminReportsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AdminReportsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/AdminReports/summary
        [HttpGet("summary")]
        public async Task<IActionResult> GetReportSummary()
        {
            var summary = new
            {
                totalPatients = await _context.Patients.CountAsync(),
                totalDoctors = await _context.Doctors.CountAsync(),
                totalPharmacyStaff = await _context.PharmacyStaff.CountAsync(),
                totalAppointments = await _context.Appointments.CountAsync(),
                pendingAppointments = await _context.Appointments.CountAsync(a => a.Status == "Pending"),
                approvedAppointments = await _context.Appointments.CountAsync(a => a.Status == "Approved"),
                checkedInAppointments = await _context.Appointments.CountAsync(a => a.Status == "CheckedIn"),
                completedAppointments = await _context.Appointments.CountAsync(a => a.Status == "Completed"),
                cancelledAppointments = await _context.Appointments.CountAsync(a => a.Status == "Cancelled"),
                totalPrescriptions = await _context.Prescriptions.CountAsync(),
                issuedPrescriptions = await _context.Prescriptions.CountAsync(p => p.Status == "Issued"),
                totalMedicines = await _context.Medicines.CountAsync(),
                lowStockMedicines = await _context.Medicines.CountAsync(m => m.StockQuantity <= m.ReorderLevel),
                totalMedicineIssues = await _context.MedicineIssues.CountAsync(),
                totalPharmacyAmount = await _context.MedicineIssues.SumAsync(m => (decimal?)m.TotalAmount) ?? 0
            };

            return Ok(summary);
        }

        // GET: api/AdminReports/appointments
        [HttpGet("appointments")]
        public async Task<IActionResult> GetAppointmentReport()
        {
            var appointments = await (
                from a in _context.Appointments
                join p in _context.Patients on a.PatientId equals p.PatientId
                join pu in _context.Users on p.UserId equals pu.UserId
                join d in _context.Doctors on a.DoctorId equals d.DoctorId
                join du in _context.Users on d.UserId equals du.UserId
                orderby a.AppointmentDate descending, a.QueueNumber ascending
                select new
                {
                    a.AppointmentId,
                    a.AppointmentNo,
                    patientName = pu.FullName,
                    patientEmail = pu.Email,
                    patientPhone = pu.Phone,
                    doctorName = du.FullName,
                    d.Specialization,
                    a.AppointmentDate,
                    a.TimeSlot,
                    a.QueueNumber,
                    a.Status,
                    a.Symptoms,
                    a.CreatedAt
                }
            ).ToListAsync();

            return Ok(appointments);
        }

        // GET: api/AdminReports/doctors
        [HttpGet("doctors")]
        public async Task<IActionResult> GetDoctorReport()
        {
            var doctors = await (
                from d in _context.Doctors
                join u in _context.Users on d.UserId equals u.UserId
                orderby u.FullName
                select new
                {
                    d.DoctorId,
                    u.FullName,
                    u.Email,
                    u.Phone,
                    d.Specialization,
                    d.Qualification,
                    d.ExperienceYears,
                    d.ConsultationFee,
                    d.ApprovalStatus,
                    d.IsAvailable,
                    u.IsActive,
                    totalAppointments = _context.Appointments.Count(a => a.DoctorId == d.DoctorId),
                    completedAppointments = _context.Appointments.Count(a => a.DoctorId == d.DoctorId && a.Status == "Completed")
                }
            ).ToListAsync();

            return Ok(doctors);
        }

        // GET: api/AdminReports/patients
        [HttpGet("patients")]
        public async Task<IActionResult> GetPatientReport()
        {
            var patients = await (
                from p in _context.Patients
                join u in _context.Users on p.UserId equals u.UserId
                orderby u.FullName
                select new
                {
                    p.PatientId,
                    u.FullName,
                    u.Email,
                    u.Phone,
                    p.Gender,
                    p.DateOfBirth,
                    p.BloodGroup,
                    p.Address,
                    p.EmergencyContact,
                    p.MedicalNotes,
                    u.IsActive,
                    totalAppointments = _context.Appointments.Count(a => a.PatientId == p.PatientId)
                }
            ).ToListAsync();

            return Ok(patients);
        }

        // GET: api/AdminReports/pharmacy-issues
        [HttpGet("pharmacy-issues")]
        public async Task<IActionResult> GetPharmacyIssueReport()
        {
            var reports = await (
                from mi in _context.MedicineIssues
                join pr in _context.Prescriptions on mi.PrescriptionId equals pr.PrescriptionId
                join a in _context.Appointments on pr.AppointmentId equals a.AppointmentId
                join p in _context.Patients on pr.PatientId equals p.PatientId
                join pu in _context.Users on p.UserId equals pu.UserId
                join d in _context.Doctors on pr.DoctorId equals d.DoctorId
                join du in _context.Users on d.UserId equals du.UserId
                join ps in _context.PharmacyStaff on mi.PharmacyStaffId equals ps.PharmacyStaffId
                join psu in _context.Users on ps.UserId equals psu.UserId
                orderby mi.IssueDate descending
                select new
                {
                    mi.MedicineIssueId,
                    a.AppointmentNo,
                    patientName = pu.FullName,
                    doctorName = du.FullName,
                    pharmacyStaffName = psu.FullName,
                    mi.IssueDate,
                    mi.TotalAmount,
                    mi.Status,
                    mi.Notes,
                    itemCount = _context.MedicineIssueItems.Count(i => i.MedicineIssueId == mi.MedicineIssueId)
                }
            ).ToListAsync();

            return Ok(reports);
        }

        // GET: api/AdminReports/low-stock
        [HttpGet("low-stock")]
        public async Task<IActionResult> GetLowStockReport()
        {
            var medicines = await _context.Medicines
                .Where(m => m.StockQuantity <= m.ReorderLevel)
                .OrderBy(m => m.StockQuantity)
                .Select(m => new
                {
                    m.MedicineId,
                    m.MedicineName,
                    m.Category,
                    m.UnitPrice,
                    m.StockQuantity,
                    m.ReorderLevel,
                    m.ExpiryDate,
                    m.IsActive
                })
                .ToListAsync();

            return Ok(medicines);
        }
    }
}