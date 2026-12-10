using System.ComponentModel.DataAnnotations;

namespace SmartHospital.API.Models
{
    public class Doctor
    {
        [Key]
        public int DoctorId { get; set; }

        public int UserId { get; set; }

        public string Specialization { get; set; } = string.Empty;

        public string? Qualification { get; set; }

        public int? ExperienceYears { get; set; }

        public decimal ConsultationFee { get; set; }

        public string ApprovalStatus { get; set; } = "Pending";

        public bool IsAvailable { get; set; } = true;

        public string? RoomNumber { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}