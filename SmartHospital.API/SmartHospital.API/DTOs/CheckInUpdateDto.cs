namespace SmartHospital.API.DTOs
{
    public class CheckInUpdateDto
    {
        public string PaymentStatus { get; set; } = "Paid";

        public string? PaymentMethod { get; set; }
    }
}