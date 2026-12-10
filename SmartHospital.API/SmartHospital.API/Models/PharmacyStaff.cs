using System.ComponentModel.DataAnnotations;

namespace SmartHospital.API.Models
{
    public class PharmacyStaff
    {
        [Key]
        public int PharmacyStaffId { get; set; }

        public int UserId { get; set; }

        public string StaffNumber { get; set; } = string.Empty;

        public string? BranchName { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}