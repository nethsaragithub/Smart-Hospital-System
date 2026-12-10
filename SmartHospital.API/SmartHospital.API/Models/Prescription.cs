using System.ComponentModel.DataAnnotations;

namespace SmartHospital.API.Models
{
    public class Prescription
    {
        [Key]
        public int PrescriptionId { get; set; }

        public int AppointmentId { get; set; }

        public int DoctorId { get; set; }

        public int PatientId { get; set; }

        public string DiagnosisNotes { get; set; } = string.Empty;

        public string? Advice { get; set; }

        public string Status { get; set; } = "SentToPharmacy";

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        public DateTime? SentToPharmacyAt { get; set; }
    }
}