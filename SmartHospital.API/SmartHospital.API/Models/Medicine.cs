using System.ComponentModel.DataAnnotations;

namespace SmartHospital.API.Models
{
    public class Medicine
    {
        [Key]
        public int MedicineId { get; set; }

        public string MedicineName { get; set; } = string.Empty;

        public string? Category { get; set; }

        public decimal UnitPrice { get; set; }

        public int StockQuantity { get; set; }

        public int ReorderLevel { get; set; } = 10;

        public DateTime? ExpiryDate { get; set; }

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}