using System.ComponentModel.DataAnnotations;

namespace SmartHospital.API.Models
{
    public class MedicineIssue
    {
        [Key]
        public int MedicineIssueId { get; set; }

        public int PrescriptionId { get; set; }

        public int PharmacyStaffId { get; set; }

        public DateTime IssueDate { get; set; } = DateTime.Now;

        public decimal TotalAmount { get; set; }

        public bool EmailReportSent { get; set; } = false;

        public string? Notes { get; set; }

        public string Status { get; set; } = "Issued";
    }
}