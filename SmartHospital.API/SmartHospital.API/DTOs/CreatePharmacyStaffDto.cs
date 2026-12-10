namespace SmartHospital.API.DTOs
{
    public class CreatePharmacyStaffDto
    {
        public string FullName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string? Phone { get; set; }

        public string Password { get; set; } = string.Empty;

        public string StaffNumber { get; set; } = string.Empty;

        public string? BranchName { get; set; }
    }
}