namespace SmartHospital.API.DTOs
{
    public class MedicineIssueReportDto
    {
        public int MedicineIssueId { get; set; }

        public string AppointmentNo { get; set; } = string.Empty;

        public string PatientName { get; set; } = string.Empty;

        public string DoctorName { get; set; } = string.Empty;

        public string PharmacyStaffName { get; set; } = string.Empty;

        public DateTime IssueDate { get; set; }

        public decimal TotalAmount { get; set; }

        public string? Notes { get; set; }

        public string Status { get; set; } = string.Empty;

        public List<MedicineIssueReportItemDto> Items { get; set; } = new();
    }

    public class MedicineIssueReportItemDto
    {
        public string MedicineName { get; set; } = string.Empty;

        public int Quantity { get; set; }

        public decimal UnitPrice { get; set; }

        public decimal TotalPrice { get; set; }
    }
}