namespace SmartHospital.API.DTOs
{
    public class BookAppointmentDto
    {
        public int DoctorId { get; set; }

        public DateTime AppointmentDate { get; set; }

        public string TimeSlot { get; set; } = string.Empty;

        public string? Symptoms { get; set; }

        public int? PatientAge { get; set; }

        public string? PatientTown { get; set; }

        public string? PaymentMethod { get; set; }
    }
}