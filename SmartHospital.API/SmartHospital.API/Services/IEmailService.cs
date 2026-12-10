namespace SmartHospital.API.Services
{
    public interface IEmailService
    {
        Task<bool> SendAppointmentApprovalEmailAsync(
            string toEmail,
            string patientName,
            string appointmentNo,
            string doctorName,
            string roomNumber,
            DateTime appointmentDate,
            string timeSlot,
            string phone,
            string town,
            string paymentStatus,
            string qrText,
            byte[] qrBytes);
    }
}