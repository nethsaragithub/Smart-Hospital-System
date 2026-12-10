namespace SmartHospital.API.DTOs
{
    public class AdminAppointmentDto
    {
        public int AppointmentId { get; set; }

        public string AppointmentNo { get; set; } = string.Empty;

        public int PatientId { get; set; }

        public string PatientName { get; set; } = string.Empty;

        public string? PatientEmail { get; set; }

        public string? PatientPhone { get; set; }

        public int DoctorId { get; set; }

        public string DoctorName { get; set; } = string.Empty;

        public string Specialization { get; set; } = string.Empty;

        public DateTime AppointmentDate { get; set; }

        public string TimeSlot { get; set; } = string.Empty;

        public string? Symptoms { get; set; }

        public int? QueueNumber { get; set; }

        public string Status { get; set; } = string.Empty;

        public string? QrCodeValue { get; set; }

        public bool HasPrescription { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}