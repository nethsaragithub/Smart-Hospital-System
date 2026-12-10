namespace SmartHospital.API.DTOs
{
    public class PatientAppointmentDto
    {
        public int AppointmentId { get; set; }

        public string AppointmentNo { get; set; } = string.Empty;

        public string DoctorName { get; set; } = string.Empty;

        public string Specialization { get; set; } = string.Empty;

        public DateTime AppointmentDate { get; set; }

        public string TimeSlot { get; set; } = string.Empty;

        public string? Symptoms { get; set; }

        public int? QueueNumber { get; set; }

        public string Status { get; set; } = string.Empty;

        public string? QrCodeValue { get; set; }

        public string? QrCodeBase64 { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}