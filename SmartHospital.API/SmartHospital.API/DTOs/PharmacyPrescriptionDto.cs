namespace SmartHospital.API.DTOs
{
    public class PharmacyPrescriptionDto
    {
        public int PrescriptionId { get; set; }

        public int AppointmentId { get; set; }

        public string AppointmentNo { get; set; } = string.Empty;

        public string PatientName { get; set; } = string.Empty;

        public string? PatientEmail { get; set; }

        public string? PatientPhone { get; set; }

        public string DoctorName { get; set; } = string.Empty;

        public string DiagnosisNotes { get; set; } = string.Empty;

        public string? Advice { get; set; }

        public string Status { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        public List<PharmacyPrescriptionItemDto> Items { get; set; } = new();
    }
}