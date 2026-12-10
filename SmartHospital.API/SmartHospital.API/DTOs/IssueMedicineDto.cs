namespace SmartHospital.API.DTOs
{
    public class IssueMedicineDto
    {
        public string? Notes { get; set; }

        public List<IssueMedicineItemDto> Items { get; set; } = new();
    }

    public class IssueMedicineItemDto
    {
        public int? MedicineId { get; set; }

        public string MedicineName { get; set; } = string.Empty;

        public int Quantity { get; set; }

        public decimal UnitPrice { get; set; }
    }
}