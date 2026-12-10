namespace SmartHospital.API.DTOs
{
    public class DoctorAppointmentDto
    {
        public int AppointmentId { get; set; }

        public string AppointmentNo { get; set; } = string.Empty;

        public int PatientId { get; set; }

        public string PatientName { get; set; } = string.Empty;

        public string? PatientEmail { get; set; }

        public string? PatientPhone { get; set; }

        public string? Gender { get; set; }

        public DateTime? DateOfBirth { get; set; }

        public string? BloodGroup { get; set; }

        public string? MedicalNotes { get; set; }

        public DateTime AppointmentDate { get; set; }

        public string TimeSlot { get; set; } = string.Empty;

        public string? Symptoms { get; set; }

        public int? QueueNumber { get; set; }

        public string Status { get; set; } = string.Empty;

        public bool HasPrescription { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}