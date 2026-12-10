namespace SmartHospital.API.DTOs
{
    public class CreatePrescriptionDto
    {
        public string DiagnosisNotes { get; set; } = string.Empty;

        public string? Advice { get; set; }

        public List<CreatePrescriptionItemDto> Items { get; set; } = new();
    }
}