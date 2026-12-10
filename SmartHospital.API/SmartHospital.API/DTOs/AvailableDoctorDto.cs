namespace SmartHospital.API.DTOs
{
    public class AvailableDoctorDto
    {
        public int DoctorId { get; set; }

        public string DoctorName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string? Phone { get; set; }

        public string Specialization { get; set; } = string.Empty;

        public string? Qualification { get; set; }

        public int? ExperienceYears { get; set; }

        public decimal ConsultationFee { get; set; }
    }
}