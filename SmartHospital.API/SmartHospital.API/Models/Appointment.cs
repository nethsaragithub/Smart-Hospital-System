using System.ComponentModel.DataAnnotations;

namespace SmartHospital.API.Models
{
    public class Appointment
    {
        [Key]
        public int AppointmentId { get; set; }

        public string AppointmentNo { get; set; } = string.Empty;

        public int PatientId { get; set; }

        public int DoctorId { get; set; }

        public DateTime AppointmentDate { get; set; }

        public string TimeSlot { get; set; } = string.Empty;

        public string? Symptoms { get; set; }

        public int? QueueNumber { get; set; }

        public string Status { get; set; } = "Pending";

        public string? QrCodeValue { get; set; }

        public string? QrCodeImagePath { get; set; }

        public int? PatientAge { get; set; }

        public string? PatientTown { get; set; }

        public string? PaymentMethod { get; set; }

        public string PaymentStatus { get; set; } = "Pending";

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        public DateTime? UpdatedAt { get; set; }
    }
}