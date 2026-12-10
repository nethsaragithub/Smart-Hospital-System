namespace SmartHospital.API.DTOs
{
    public class PatientListDto
    {
        public int PatientId { get; set; }

        public int UserId { get; set; }

        public string FullName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string? Phone { get; set; }

        public string? Gender { get; set; }

        public DateTime? DateOfBirth { get; set; }

        public string? BloodGroup { get; set; }

        public string? Address { get; set; }

        public string? EmergencyContact { get; set; }

        public string? MedicalNotes { get; set; }

        public bool IsActive { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}