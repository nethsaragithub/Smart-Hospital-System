namespace SmartHospital.API.DTOs
{
    public class PharmacyStaffListDto
    {
        public int PharmacyStaffId { get; set; }

        public int UserId { get; set; }

        public string FullName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string? Phone { get; set; }

        public string StaffNumber { get; set; } = string.Empty;

        public string? BranchName { get; set; }

        public bool IsActive { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}