namespace SmartHospital.API.DTOs
{
    public class DoctorListDto
    {
        public int DoctorId { get; set; }

        public int UserId { get; set; }

        public string FullName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string? Phone { get; set; }

        public string Specialization { get; set; } = string.Empty;

        public string? Qualification { get; set; }

        public int? ExperienceYears { get; set; }

        public decimal ConsultationFee { get; set; }

        public string ApprovalStatus { get; set; } = string.Empty;

        public bool IsAvailable { get; set; }

        public bool IsActive { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}