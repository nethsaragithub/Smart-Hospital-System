using Microsoft.EntityFrameworkCore;
using SmartHospital.API.Models;

namespace SmartHospital.API.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<User> Users { get; set; }

        public DbSet<Doctor> Doctors { get; set; }

        public DbSet<Patient> Patients { get; set; }

        public DbSet<PharmacyStaff> PharmacyStaff { get; set; }

        public DbSet<Appointment> Appointments { get; set; }

        public DbSet<DoctorAvailability> DoctorAvailability { get; set; }

        public DbSet<Prescription> Prescriptions { get; set; }

        public DbSet<PrescriptionItem> PrescriptionItems { get; set; }

        public DbSet<Medicine> Medicines { get; set; }

        public DbSet<MedicineIssue> MedicineIssues { get; set; }

        public DbSet<MedicineIssueItem> MedicineIssueItems { get; set; }
        public DbSet<Notification> Notifications { get; set; }
    }
}