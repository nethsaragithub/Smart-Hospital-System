using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SmartHospital.API.Models
{
    public class MedicineIssueItem
    {
        [Key]
        public int MedicineIssueItemId { get; set; }

        public int MedicineIssueId { get; set; }

        public int? MedicineId { get; set; }

        public string MedicineName { get; set; } = string.Empty;

        public int Quantity { get; set; }

        public decimal UnitPrice { get; set; }

        [DatabaseGenerated(DatabaseGeneratedOption.Computed)]
        public decimal TotalPrice { get; private set; }
    }
}