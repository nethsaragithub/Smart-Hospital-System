namespace SmartHospital.API.DTOs
{
    public class UpdatePharmacyStaffDto
    {
        public string FullName { get; set; } = string.Empty;

        public string? Phone { get; set; }

        public string StaffNumber { get; set; } = string.Empty;

        public string? BranchName { get; set; }
    }
}