namespace SmartHospital.API.DTOs
{
    public class UserProfileDto
    {
        public int UserId { get; set; }

        public string FullName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string? Phone { get; set; }

        public string Role { get; set; } = string.Empty;

        public bool IsActive { get; set; }

        public string? Gender { get; set; }

        public DateTime? DateOfBirth { get; set; }

        public string? BloodGroup { get; set; }

        public string? Address { get; set; }

        public string? EmergencyContact { get; set; }

        public string? Specialization { get; set; }

        public string? Qualification { get; set; }

        public int? ExperienceYears { get; set; }

        public decimal? ConsultationFee { get; set; }

        public string? ApprovalStatus { get; set; }

        public string? RoomNumber { get; set; }

        public bool? IsAvailable { get; set; }

        public string? StaffNumber { get; set; }

        public string? BranchName { get; set; }
    }
}
