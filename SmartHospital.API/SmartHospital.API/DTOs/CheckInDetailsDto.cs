namespace SmartHospital.API.DTOs
{
    public class CheckInDetailsDto
    {
        public int AppointmentId { get; set; }

        public string AppointmentNo { get; set; } = string.Empty;

        public string PatientName { get; set; } = string.Empty;

        public string? PatientEmail { get; set; }

        public string? PatientPhone { get; set; }

        public int? PatientAge { get; set; }

        public string? PatientTown { get; set; }

        public string DoctorName { get; set; } = string.Empty;

        public string Specialization { get; set; } = string.Empty;

        public string? RoomNumber { get; set; }

        public DateTime AppointmentDate { get; set; }

        public string TimeSlot { get; set; } = string.Empty;

        public int? QueueNumber { get; set; }

        public string Status { get; set; } = string.Empty;

        public string? PaymentMethod { get; set; }

        public string PaymentStatus { get; set; } = string.Empty;

        public string? Symptoms { get; set; }
    }
}