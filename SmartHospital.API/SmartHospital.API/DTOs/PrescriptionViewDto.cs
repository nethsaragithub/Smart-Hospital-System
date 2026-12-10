namespace SmartHospital.API.DTOs
{
    public class PrescriptionViewDto
    {
        public int PrescriptionId { get; set; }

        public string AppointmentNo { get; set; } = string.Empty;

        public string PatientName { get; set; } = string.Empty;

        public string DoctorName { get; set; } = string.Empty;

        public string DiagnosisNotes { get; set; } = string.Empty;

        public string? Advice { get; set; }

        public string Status { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        public List<CreatePrescriptionItemDto> Items { get; set; } = new();
    }
}