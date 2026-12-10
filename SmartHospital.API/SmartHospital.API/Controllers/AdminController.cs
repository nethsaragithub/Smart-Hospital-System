using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartHospital.API.Data;
using System.Data;

namespace SmartHospital.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AdminController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AdminController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/Admin/dashboard-summary
        [HttpGet("dashboard-summary")]
        public async Task<IActionResult> GetDashboardSummary()
        {
            try
            {
                var connection = _context.Database.GetDbConnection();

                if (connection.State != ConnectionState.Open)
                {
                    await connection.OpenAsync();
                }

                using var command = connection.CreateCommand();

                command.CommandText = @"
                    SELECT
                        (SELECT COUNT(*) FROM Patients) AS TotalPatients,
                        (SELECT COUNT(*) FROM Doctors) AS TotalDoctors,
                        (SELECT COUNT(*) FROM PharmacyStaff) AS TotalPharmacyStaff,
                        (SELECT COUNT(*) FROM Appointments) AS TotalAppointments,
                        (SELECT COUNT(*) FROM Appointments WHERE Status = 'Pending') AS PendingAppointments,
                        (SELECT COUNT(*) FROM Appointments WHERE Status = 'Approved') AS ApprovedAppointments,
                        (SELECT COUNT(*) FROM Appointments WHERE Status = 'Completed') AS CompletedAppointments,
                        (SELECT COUNT(*) FROM Prescriptions) AS TotalPrescriptions,
                        (SELECT COUNT(*) FROM Medicines) AS TotalMedicines,
                        (SELECT COUNT(*) FROM Medicines WHERE StockQuantity <= ReorderLevel) AS LowStockMedicines
                ";

                using var reader = await command.ExecuteReaderAsync();

                if (await reader.ReadAsync())
                {
                    var summary = new
                    {
                        totalPatients = Convert.ToInt32(reader["TotalPatients"]),
                        totalDoctors = Convert.ToInt32(reader["TotalDoctors"]),
                        totalPharmacyStaff = Convert.ToInt32(reader["TotalPharmacyStaff"]),
                        totalAppointments = Convert.ToInt32(reader["TotalAppointments"]),
                        pendingAppointments = Convert.ToInt32(reader["PendingAppointments"]),
                        approvedAppointments = Convert.ToInt32(reader["ApprovedAppointments"]),
                        completedAppointments = Convert.ToInt32(reader["CompletedAppointments"]),
                        totalPrescriptions = Convert.ToInt32(reader["TotalPrescriptions"]),
                        totalMedicines = Convert.ToInt32(reader["TotalMedicines"]),
                        lowStockMedicines = Convert.ToInt32(reader["LowStockMedicines"])
                    };

                    return Ok(summary);
                }

                return Ok(new
                {
                    totalPatients = 0,
                    totalDoctors = 0,
                    totalPharmacyStaff = 0,
                    totalAppointments = 0,
                    pendingAppointments = 0,
                    approvedAppointments = 0,
                    completedAppointments = 0,
                    totalPrescriptions = 0,
                    totalMedicines = 0,
                    lowStockMedicines = 0
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Error loading admin dashboard summary.",
                    error = ex.Message
                });
            }
        }
    }
}