using System.ComponentModel.DataAnnotations;

namespace SmartHospital.API.Models
{
    public class PrescriptionItem
    {
        [Key]
        public int PrescriptionItemId { get; set; }

        public int PrescriptionId { get; set; }

        public string MedicineName { get; set; } = string.Empty;

        public string? Dosage { get; set; }

        public string? Frequency { get; set; }

        public string? Duration { get; set; }

        public string? Instructions { get; set; }
    }
}