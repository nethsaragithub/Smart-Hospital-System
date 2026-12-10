using System.ComponentModel.DataAnnotations;

namespace SmartHospital.API.Models
{
    public class Patient
    {
        [Key]
        public int PatientId { get; set; }

        public int UserId { get; set; }

        public string? Gender { get; set; }

        public DateTime? DateOfBirth { get; set; }

        public string? BloodGroup { get; set; }

        public string? Address { get; set; }

        public string? EmergencyContact { get; set; }

        public string? MedicalNotes { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}