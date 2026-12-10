import { useEffect, useState } from "react";
import api from "../services/api";
import PharmacyLayout from "../components/PharmacyLayout";

function PharmacyReports() {
  const [reports, setReports] = useState([]);
  const [message, setMessage] = useState("");

  const loadReports = async () => {
    try {
      const response = await api.get("/Pharmacy/issues");
      setReports(response.data);
    } catch {
      setMessage("Unable to load medicine reports.");
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const printReport = (report) => {
    const itemsText = report.items
      .map(
        (item) =>
          `${item.medicineName} | Qty: ${item.quantity} | Unit: Rs. ${item.unitPrice} | Total: Rs. ${item.totalPrice}`
      )
      .join("\n");

    const printContent = `
Smart Hospital Management System
Medicine Issue Report

Report ID: ${report.medicineIssueId}
Appointment No: ${report.appointmentNo}
Patient: ${report.patientName}
Doctor: ${report.doctorName}
Pharmacy Staff: ${report.pharmacyStaffName}
Issue Date: ${report.issueDate ? report.issueDate.substring(0, 10) : "-"}
Status: ${report.status}

Medicines:
${itemsText}

Total Amount: Rs. ${report.totalAmount}
Notes: ${report.notes || "-"}
`;

    const printWindow = window.open("", "_blank");

    printWindow.document.write(`
      <html>
        <head>
          <title>Medicine Issue Report</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 25px;
            }

            pre {
              font-size: 15px;
              line-height: 1.6;
              white-space: pre-wrap;
            }
          </style>
        </head>
        <body>
          <pre>${printContent}</pre>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.print();
  };

  return (
    <PharmacyLayout
      title="Medicine Reports"
      subtitle="View and print medicine issue reports."
    >
      {message && <p className="message">{message}</p>}

      <div className="table-card">
        <h2>Medicine Issue Reports</h2>

        <div className="report-grid">
          {reports.length === 0 ? (
            <p>No medicine issue reports found.</p>
          ) : (
            reports.map((report) => (
              <div className="report-card" key={report.medicineIssueId}>
                <h3>Report #{report.medicineIssueId}</h3>

                <p>
                  <b>Appointment:</b> {report.appointmentNo}
                </p>

                <p>
                  <b>Patient:</b> {report.patientName}
                </p>

                <p>
                  <b>Doctor:</b> {report.doctorName}
                </p>

                <p>
                  <b>Issued By:</b> {report.pharmacyStaffName}
                </p>

                <p>
                  <b>Date:</b>{" "}
                  {report.issueDate ? report.issueDate.substring(0, 10) : "-"}
                </p>

                <p>
                  <b>Status:</b>{" "}
                  <span className={`status-badge ${report.status}`}>
                    {report.status}
                  </span>
                </p>

                <p>
                  <b>Total:</b> Rs. {report.totalAmount}
                </p>

                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Medicine</th>
                        <th>Qty</th>
                        <th>Unit</th>
                        <th>Total</th>
                      </tr>
                    </thead>

                    <tbody>
                      {report.items.map((item, index) => (
                        <tr key={index}>
                          <td>{item.medicineName}</td>
                          <td>{item.quantity}</td>
                          <td>Rs. {item.unitPrice}</td>
                          <td>Rs. {item.totalPrice}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <button onClick={() => printReport(report)}>Print Report</button>
              </div>
            ))
          )}
        </div>
      </div>
    </PharmacyLayout>
  );
}

export default PharmacyReports;