using System.ComponentModel.DataAnnotations;

namespace SmartHospital.API.Models
{
    public class DoctorAvailability
    {
        [Key]
        public int AvailabilityId { get; set; }

        public int DoctorId { get; set; }

        public DateTime AvailableDate { get; set; }

        public TimeSpan StartTime { get; set; }

        public TimeSpan EndTime { get; set; }

        public int MaxAppointments { get; set; } = 10;

        public bool IsActive { get; set; } = true;
    }
}