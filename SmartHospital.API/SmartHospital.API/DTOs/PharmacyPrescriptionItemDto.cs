namespace SmartHospital.API.DTOs
{
    public class PharmacyPrescriptionItemDto
    {
        public int PrescriptionItemId { get; set; }

        public string MedicineName { get; set; } = string.Empty;

        public string? Dosage { get; set; }

        public string? Frequency { get; set; }

        public string? Duration { get; set; }

        public string? Instructions { get; set; }
    }
}