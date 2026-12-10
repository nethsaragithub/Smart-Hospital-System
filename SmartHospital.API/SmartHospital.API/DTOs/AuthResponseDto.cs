namespace SmartHospital.API.DTOs
{
    public class AuthResponseDto
    {
        public string Message { get; set; } = string.Empty;

        public string Token { get; set; } = string.Empty;

        public int UserId { get; set; }

        public string FullName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string Role { get; set; } = string.Empty;

        public bool IsNewAccount { get; set; }
    }
}
