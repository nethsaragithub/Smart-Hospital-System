using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;
using MimeKit.Utils;

namespace SmartHospital.API.Services
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<EmailService> _logger;

        public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
        {
            _configuration = configuration;
            _logger = logger;
        }

        public async Task<bool> SendAppointmentApprovalEmailAsync(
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
            byte[] qrBytes)
        {
            var smtpHost = _configuration["EmailSettings:SmtpHost"];
            var smtpPort = Convert.ToInt32(_configuration["EmailSettings:SmtpPort"]);
            var senderName = _configuration["EmailSettings:SenderName"];
            var senderEmail = _configuration["EmailSettings:SenderEmail"];
            var username = _configuration["EmailSettings:Username"];
            var password = _configuration["EmailSettings:Password"];

            if (string.IsNullOrWhiteSpace(username) ||
                string.IsNullOrWhiteSpace(password) ||
                username == "your_email@gmail.com")
            {
                _logger.LogWarning("Appointment approval email was skipped because SMTP settings are not configured.");
                return false;
            }

            try
            {
                var message = new MimeMessage();
                message.From.Add(new MailboxAddress(senderName, senderEmail));
                message.To.Add(MailboxAddress.Parse(toEmail));
                message.Subject = $"Appointment Approved - {appointmentNo}";

                var builder = new BodyBuilder();

                var qrImage = builder.LinkedResources.Add("appointment-qr.png", qrBytes);
                qrImage.ContentId = MimeUtils.GenerateMessageId();

                builder.Attachments.Add($"appointment-{appointmentNo}-qr.png", qrBytes);

                builder.TextBody =
                    $"Smart Hospital Appointment Approved{Environment.NewLine}{Environment.NewLine}" +
                    $"Dear {patientName},{Environment.NewLine}{Environment.NewLine}" +
                    $"Your appointment request has been approved.{Environment.NewLine}{Environment.NewLine}" +
                    $"Appointment No: {appointmentNo}{Environment.NewLine}" +
                    $"Patient Name: {patientName}{Environment.NewLine}" +
                    $"Phone: {phone}{Environment.NewLine}" +
                    $"Town: {town}{Environment.NewLine}" +
                    $"Doctor: {doctorName}{Environment.NewLine}" +
                    $"Room Number: {roomNumber}{Environment.NewLine}" +
                    $"Date: {appointmentDate:yyyy-MM-dd}{Environment.NewLine}" +
                    $"Time: {timeSlot}{Environment.NewLine}" +
                    $"Payment Status: {paymentStatus}{Environment.NewLine}{Environment.NewLine}" +
                    $"Please show the attached QR code when you arrive at the hospital.{Environment.NewLine}{Environment.NewLine}" +
                    $"{qrText}";

                builder.HtmlBody = $@"
                    <h2>Smart Hospital Appointment Approved</h2>

                    <p>Dear {patientName},</p>

                    <p>Your appointment request has been approved.</p>

                    <h3>Appointment Details</h3>
                    <p><b>Appointment No:</b> {appointmentNo}</p>
                    <p><b>Patient Name:</b> {patientName}</p>
                    <p><b>Phone:</b> {phone}</p>
                    <p><b>Town:</b> {town}</p>
                    <p><b>Doctor:</b> {doctorName}</p>
                    <p><b>Room Number:</b> {roomNumber}</p>
                    <p><b>Date:</b> {appointmentDate:yyyy-MM-dd}</p>
                    <p><b>Time:</b> {timeSlot}</p>
                    <p><b>Payment Status:</b> {paymentStatus}</p>

                    <h3>Your QR Code</h3>
                    <p>Please show this QR code when you arrive at the hospital. The same QR image is also attached to this email.</p>
                    <img src='cid:{qrImage.ContentId}' width='180' height='180' />

                    <hr />
                    <p>{qrText}</p>
                ";

                message.Body = builder.ToMessageBody();

                using var client = new SmtpClient();
                await client.ConnectAsync(smtpHost, smtpPort, SecureSocketOptions.StartTls);
                await client.AuthenticateAsync(username, password);
                await client.SendAsync(message);
                await client.DisconnectAsync(true);

                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Failed to send appointment approval email for appointment {AppointmentNo}.",
                    appointmentNo);
                return false;
            }
        }
    }
}
