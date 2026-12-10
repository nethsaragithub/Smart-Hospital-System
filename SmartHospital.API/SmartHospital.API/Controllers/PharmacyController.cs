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
    [Authorize(Roles = "Pharmacy")]
    public class PharmacyController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PharmacyController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/Pharmacy/prescriptions
        [HttpGet("prescriptions")]
        public async Task<IActionResult> GetPrescriptions()
        {
            var prescriptions = await (
                from pr in _context.Prescriptions
                join a in _context.Appointments on pr.AppointmentId equals a.AppointmentId
                join p in _context.Patients on pr.PatientId equals p.PatientId
                join pu in _context.Users on p.UserId equals pu.UserId
                join d in _context.Doctors on pr.DoctorId equals d.DoctorId
                join du in _context.Users on d.UserId equals du.UserId
                orderby pr.CreatedAt descending
                select new PharmacyPrescriptionDto
                {
                    PrescriptionId = pr.PrescriptionId,
                    AppointmentId = pr.AppointmentId,
                    AppointmentNo = a.AppointmentNo,
                    PatientName = pu.FullName,
                    PatientEmail = pu.Email,
                    PatientPhone = pu.Phone,
                    DoctorName = du.FullName,
                    DiagnosisNotes = pr.DiagnosisNotes,
                    Advice = pr.Advice,
                    Status = pr.Status,
                    CreatedAt = pr.CreatedAt
                }
            ).ToListAsync();

            foreach (var prescription in prescriptions)
            {
                prescription.Items = await _context.PrescriptionItems
                    .Where(i => i.PrescriptionId == prescription.PrescriptionId)
                    .Select(i => new PharmacyPrescriptionItemDto
                    {
                        PrescriptionItemId = i.PrescriptionItemId,
                        MedicineName = i.MedicineName,
                        Dosage = i.Dosage,
                        Frequency = i.Frequency,
                        Duration = i.Duration,
                        Instructions = i.Instructions
                    })
                    .ToListAsync();
            }

            return Ok(prescriptions);
        }

        // GET: api/Pharmacy/prescriptions/1
        [HttpGet("prescriptions/{prescriptionId}")]
        public async Task<IActionResult> GetPrescriptionById(int prescriptionId)
        {
            var prescription = await (
                from pr in _context.Prescriptions
                join a in _context.Appointments on pr.AppointmentId equals a.AppointmentId
                join p in _context.Patients on pr.PatientId equals p.PatientId
                join pu in _context.Users on p.UserId equals pu.UserId
                join d in _context.Doctors on pr.DoctorId equals d.DoctorId
                join du in _context.Users on d.UserId equals du.UserId
                where pr.PrescriptionId == prescriptionId
                select new PharmacyPrescriptionDto
                {
                    PrescriptionId = pr.PrescriptionId,
                    AppointmentId = pr.AppointmentId,
                    AppointmentNo = a.AppointmentNo,
                    PatientName = pu.FullName,
                    PatientEmail = pu.Email,
                    PatientPhone = pu.Phone,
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
                .Select(i => new PharmacyPrescriptionItemDto
                {
                    PrescriptionItemId = i.PrescriptionItemId,
                    MedicineName = i.MedicineName,
                    Dosage = i.Dosage,
                    Frequency = i.Frequency,
                    Duration = i.Duration,
                    Instructions = i.Instructions
                })
                .ToListAsync();

            return Ok(prescription);
        }

        // GET: api/Pharmacy/medicines
        [HttpGet("medicines")]
        public async Task<IActionResult> GetMedicines()
        {
            var medicines = await _context.Medicines
                .Where(m => m.IsActive == true)
                .OrderBy(m => m.MedicineName)
                .Select(m => new MedicineDto
                {
                    MedicineId = m.MedicineId,
                    MedicineName = m.MedicineName,
                    Category = m.Category,
                    UnitPrice = m.UnitPrice,
                    StockQuantity = m.StockQuantity,
                    ReorderLevel = m.ReorderLevel,
                    ExpiryDate = m.ExpiryDate,
                    IsActive = m.IsActive
                })
                .ToListAsync();

            return Ok(medicines);
        }

        // POST: api/Pharmacy/prescriptions/1/issue
        [HttpPost("prescriptions/{prescriptionId}/issue")]
        public async Task<IActionResult> IssueMedicines(int prescriptionId, IssueMedicineDto dto)
        {
            if (dto.Items == null || dto.Items.Count == 0)
            {
                return BadRequest(new { message = "At least one medicine item is required." });
            }

            var userId = GetLoggedInUserId();

            if (userId == null)
            {
                return Unauthorized(new { message = "Invalid login session." });
            }

            var pharmacyStaff = await _context.PharmacyStaff
                .FirstOrDefaultAsync(ps => ps.UserId == userId.Value);

            if (pharmacyStaff == null)
            {
                return BadRequest(new { message = "Pharmacy staff profile not found." });
            }

            var prescription = await _context.Prescriptions.FindAsync(prescriptionId);

            if (prescription == null)
            {
                return NotFound(new { message = "Prescription not found." });
            }

            if (prescription.Status == "Issued")
            {
                return BadRequest(new { message = "Medicines already issued for this prescription." });
            }

            decimal totalAmount = 0;

            foreach (var item in dto.Items)
            {
                if (string.IsNullOrWhiteSpace(item.MedicineName))
                {
                    return BadRequest(new { message = "Medicine name is required." });
                }

                if (item.Quantity <= 0)
                {
                    return BadRequest(new { message = "Quantity must be greater than 0." });
                }

                if (item.UnitPrice < 0)
                {
                    return BadRequest(new { message = "Unit price cannot be negative." });
                }

                if (item.MedicineId.HasValue)
                {
                    var medicine = await _context.Medicines.FindAsync(item.MedicineId.Value);

                    if (medicine == null)
                    {
                        return BadRequest(new { message = $"Medicine not found: {item.MedicineName}" });
                    }

                    if (medicine.StockQuantity < item.Quantity)
                    {
                        return BadRequest(new
                        {
                            message = $"Not enough stock for {medicine.MedicineName}. Available stock: {medicine.StockQuantity}"
                        });
                    }
                }

                totalAmount += item.Quantity * item.UnitPrice;
            }

            var medicineIssue = new MedicineIssue
            {
                PrescriptionId = prescriptionId,
                PharmacyStaffId = pharmacyStaff.PharmacyStaffId,
                IssueDate = DateTime.Now,
                TotalAmount = totalAmount,
                EmailReportSent = false,
                Notes = dto.Notes,
                Status = "Issued"
            };

            _context.MedicineIssues.Add(medicineIssue);
            await _context.SaveChangesAsync();

            foreach (var item in dto.Items)
            {
                var medicineName = item.MedicineName;
                var unitPrice = item.UnitPrice;

                if (item.MedicineId.HasValue)
                {
                    var medicine = await _context.Medicines.FindAsync(item.MedicineId.Value);

                    if (medicine != null)
                    {
                        medicine.StockQuantity -= item.Quantity;
                        medicineName = medicine.MedicineName;
                        unitPrice = medicine.UnitPrice;
                    }
                }

                var issueItem = new MedicineIssueItem
                {
                    MedicineIssueId = medicineIssue.MedicineIssueId,
                    MedicineId = item.MedicineId,
                    MedicineName = medicineName,
                    Quantity = item.Quantity,
                    UnitPrice = unitPrice
                };

                _context.MedicineIssueItems.Add(issueItem);
            }

            prescription.Status = "Issued";

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Medicines issued successfully.",
                medicineIssue.MedicineIssueId,
                medicineIssue.TotalAmount,
                prescription.Status
            });
        }
        // PATCH: api/Pharmacy/prescriptions/5/ready
        [HttpPatch("prescriptions/{prescriptionId}/ready")]
        public async Task<IActionResult> MarkPrescriptionReady(int prescriptionId)
        {
            var prescription = await _context.Prescriptions.FindAsync(prescriptionId);

            if (prescription == null)
            {
                return NotFound(new { message = "Prescription not found." });
            }

            if (prescription.Status == "Issued")
            {
                return BadRequest(new { message = "This prescription has already been issued." });
            }

            prescription.Status = "Ready";

            var patient = await _context.Patients.FindAsync(prescription.PatientId);

            if (patient != null)
            {
                var notification = new Notification
                {
                    UserId = patient.UserId,
                    Title = "Medicine Ready",
                    Message = "Your medicine is ready. Please collect it from the pharmacy.",
                    NotificationType = "MedicineReady",
                    IsRead = false,
                    CreatedAt = DateTime.Now
                };

                _context.Notifications.Add(notification);
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Prescription marked as ready and patient notification created.",
                prescription.PrescriptionId,
                prescription.Status
            });
        }

        // GET: api/Pharmacy/issues
        [HttpGet("issues")]
        public async Task<IActionResult> GetMedicineIssueReports()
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
                select new MedicineIssueReportDto
                {
                    MedicineIssueId = mi.MedicineIssueId,
                    AppointmentNo = a.AppointmentNo,
                    PatientName = pu.FullName,
                    DoctorName = du.FullName,
                    PharmacyStaffName = psu.FullName,
                    IssueDate = mi.IssueDate,
                    TotalAmount = mi.TotalAmount,
                    Notes = mi.Notes,
                    Status = mi.Status
                }
            ).ToListAsync();

            foreach (var report in reports)
            {
                report.Items = await _context.MedicineIssueItems
                    .Where(i => i.MedicineIssueId == report.MedicineIssueId)
                    .Select(i => new MedicineIssueReportItemDto
                    {
                        MedicineName = i.MedicineName,
                        Quantity = i.Quantity,
                        UnitPrice = i.UnitPrice,
                        TotalPrice = i.Quantity * i.UnitPrice
                    })
                    .ToListAsync();
            }

            return Ok(reports);
        }

        // GET: api/Pharmacy/issues/1
        [HttpGet("issues/{medicineIssueId}")]
        public async Task<IActionResult> GetMedicineIssueReportById(int medicineIssueId)
        {
            var report = await (
                from mi in _context.MedicineIssues
                join pr in _context.Prescriptions on mi.PrescriptionId equals pr.PrescriptionId
                join a in _context.Appointments on pr.AppointmentId equals a.AppointmentId
                join p in _context.Patients on pr.PatientId equals p.PatientId
                join pu in _context.Users on p.UserId equals pu.UserId
                join d in _context.Doctors on pr.DoctorId equals d.DoctorId
                join du in _context.Users on d.UserId equals du.UserId
                join ps in _context.PharmacyStaff on mi.PharmacyStaffId equals ps.PharmacyStaffId
                join psu in _context.Users on ps.UserId equals psu.UserId
                where mi.MedicineIssueId == medicineIssueId
                select new MedicineIssueReportDto
                {
                    MedicineIssueId = mi.MedicineIssueId,
                    AppointmentNo = a.AppointmentNo,
                    PatientName = pu.FullName,
                    DoctorName = du.FullName,
                    PharmacyStaffName = psu.FullName,
                    IssueDate = mi.IssueDate,
                    TotalAmount = mi.TotalAmount,
                    Notes = mi.Notes,
                    Status = mi.Status
                }
            ).FirstOrDefaultAsync();

            if (report == null)
            {
                return NotFound(new { message = "Medicine issue report not found." });
            }

            report.Items = await _context.MedicineIssueItems
                .Where(i => i.MedicineIssueId == report.MedicineIssueId)
                .Select(i => new MedicineIssueReportItemDto
                {
                    MedicineName = i.MedicineName,
                    Quantity = i.Quantity,
                    UnitPrice = i.UnitPrice,
                    TotalPrice = i.Quantity * i.UnitPrice
                })
                .ToListAsync();

            return Ok(report);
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