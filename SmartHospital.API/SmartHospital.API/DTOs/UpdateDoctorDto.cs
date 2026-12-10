namespace SmartHospital.API.DTOs
{
    public class UpdateDoctorDto
    {
        public string FullName { get; set; } = string.Empty;

        public string? Phone { get; set; }

        public string Specialization { get; set; } = string.Empty;

        public string? Qualification { get; set; }

        public int? ExperienceYears { get; set; }

        public decimal ConsultationFee { get; set; }

        public bool IsAvailable { get; set; }
    }
}