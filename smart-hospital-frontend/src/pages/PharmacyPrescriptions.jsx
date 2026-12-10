import { useEffect, useState } from "react";
import api from "../services/api";
import PharmacyLayout from "../components/PharmacyLayout";

function PharmacyPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [reports, setReports] = useState([]);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [message, setMessage] = useState("");

  const [issueData, setIssueData] = useState({
    notes: "",
    items: [],
  });

  const loadPrescriptions = async () => {
    try {
      const response = await api.get("/Pharmacy/prescriptions");
      setPrescriptions(response.data);
    } catch {
      setMessage("Unable to load prescriptions.");
    }
  };

  const loadMedicines = async () => {
    try {
      const response = await api.get("/Pharmacy/medicines");
      setMedicines(response.data);
    } catch {
      setMessage("Unable to load medicines.");
    }
  };

  const loadReports = async () => {
    try {
      const response = await api.get("/Pharmacy/issues");
      setReports(response.data);
    } catch {
      setMessage("Unable to load medicine reports.");
    }
  };

  useEffect(() => {
    loadPrescriptions();
    loadMedicines();
    loadReports();
  }, []);

  const selectPrescription = (prescription) => {
    setSelectedPrescription(prescription);
    setMessage("");

    const mappedItems = prescription.items.map((item) => {
      const matchedMedicine = medicines.find(
        (m) => m.medicineName.toLowerCase() === item.medicineName.toLowerCase()
      );

      return {
        medicineId: matchedMedicine ? matchedMedicine.medicineId : "",
        medicineName: item.medicineName,
        quantity: 1,
        unitPrice: matchedMedicine ? matchedMedicine.unitPrice : 0,
      };
    });

    setIssueData({
      notes: "",
      items:
        mappedItems.length > 0
          ? mappedItems
          : [
              {
                medicineId: "",
                medicineName: "",
                quantity: 1,
                unitPrice: 0,
              },
            ],
    });
  };

  const markPrescriptionReady = async (prescriptionId) => {
    try {
      await api.patch(`/Pharmacy/prescriptions/${prescriptionId}/ready`);

      setMessage("Medicine marked as ready. Patient notification created.");

      loadPrescriptions();
      loadReports();
    } catch (error) {
      if (error.response) {
        setMessage(error.response.data.message || "Unable to mark as ready.");
      } else {
        setMessage("Cannot connect to backend API.");
      }
    }
  };

  const handleIssueChange = (e) => {
    setIssueData({
      ...issueData,
      [e.target.name]: e.target.value,
    });
  };

  const handleItemChange = (index, e) => {
    const { name, value } = e.target;
    const updatedItems = [...issueData.items];

    if (name === "medicineId") {
      const selectedMedicine = medicines.find(
        (m) => m.medicineId === parseInt(value)
      );

      updatedItems[index].medicineId = value;

      if (selectedMedicine) {
        updatedItems[index].medicineName = selectedMedicine.medicineName;
        updatedItems[index].unitPrice = selectedMedicine.unitPrice;
      }
    } else {
      updatedItems[index][name] = value;
    }

    setIssueData({
      ...issueData,
      items: updatedItems,
    });
  };

  const addIssueItem = () => {
    setIssueData({
      ...issueData,
      items: [
        ...issueData.items,
        {
          medicineId: "",
          medicineName: "",
          quantity: 1,
          unitPrice: 0,
        },
      ],
    });
  };

  const removeIssueItem = (index) => {
    const updatedItems = issueData.items.filter((_, i) => i !== index);

    setIssueData({
      ...issueData,
      items:
        updatedItems.length > 0
          ? updatedItems
          : [
              {
                medicineId: "",
                medicineName: "",
                quantity: 1,
                unitPrice: 0,
              },
            ],
    });
  };

  const getTotalAmount = () => {
    return issueData.items.reduce((total, item) => {
      const qty = parseInt(item.quantity) || 0;
      const price = parseFloat(item.unitPrice) || 0;

      return total + qty * price;
    }, 0);
  };

  const issueMedicines = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!selectedPrescription) {
      setMessage("Please select a prescription first.");
      return;
    }

    const validItems = issueData.items.filter(
      (item) => item.medicineName.trim() !== "" && parseInt(item.quantity) > 0
    );

    if (validItems.length === 0) {
      setMessage("Please add at least one valid medicine item.");
      return;
    }

    try {
      await api.post(
        `/Pharmacy/prescriptions/${selectedPrescription.prescriptionId}/issue`,
        {
          notes: issueData.notes,
          items: validItems.map((item) => ({
            medicineId: item.medicineId ? parseInt(item.medicineId) : null,
            medicineName: item.medicineName,
            quantity: parseInt(item.quantity),
            unitPrice: parseFloat(item.unitPrice),
          })),
        }
      );

      setMessage("Medicines issued successfully.");

      setSelectedPrescription(null);

      setIssueData({
        notes: "",
        items: [],
      });

      loadPrescriptions();
      loadMedicines();
      loadReports();
    } catch (error) {
      if (error.response) {
        setMessage(error.response.data.message || "Medicine issue failed.");
      } else {
        setMessage("Cannot connect to backend API.");
      }
    }
  };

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

            h2 {
              color: #073b63;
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
      title="Pharmacy Prescriptions"
      subtitle="View prescriptions, mark medicine ready, issue medicines and generate reports."
    >
      {message && <p className="message">{message}</p>}

      <div className="table-card">
        <h2>Prescription List</h2>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Appointment No</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Status</th>
                <th>Date</th>
                <th>Medicines</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {prescriptions.length === 0 ? (
                <tr>
                  <td colSpan="7">No prescriptions found.</td>
                </tr>
              ) : (
                prescriptions.map((prescription) => (
                  <tr key={prescription.prescriptionId}>
                    <td>{prescription.appointmentNo}</td>
                    <td>
                      <b>{prescription.patientName}</b>
                      <br />
                      <small>{prescription.patientPhone || "-"}</small>
                    </td>
                    <td>{prescription.doctorName}</td>

                    <td>
                      <span className={`status-badge ${prescription.status}`}>
                        {prescription.status}
                      </span>
                    </td>

                    <td>
                      {prescription.createdAt
                        ? prescription.createdAt.substring(0, 10)
                        : "-"}
                    </td>

                    <td>{prescription.items.length}</td>

                    <td>
                      <div className="action-buttons">
                        <button
                          disabled={prescription.status === "Issued"}
                          onClick={() => selectPrescription(prescription)}
                        >
                          {prescription.status === "Issued"
                            ? "Issued"
                            : "Issue Medicines"}
                        </button>

                        <button
                          className="approve-btn"
                          disabled={
                            prescription.status === "Ready" ||
                            prescription.status === "Issued"
                          }
                          onClick={() =>
                            markPrescriptionReady(prescription.prescriptionId)
                          }
                        >
                          Mark Ready
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedPrescription && (
        <div className="form-card">
          <h2>Issue Medicines</h2>

          <div className="patient-info-box">
            <h3>Prescription Details</h3>

            <p>
              <b>Appointment No:</b> {selectedPrescription.appointmentNo}
            </p>

            <p>
              <b>Patient:</b> {selectedPrescription.patientName}
            </p>

            <p>
              <b>Phone:</b> {selectedPrescription.patientPhone || "-"}
            </p>

            <p>
              <b>Email:</b> {selectedPrescription.patientEmail || "-"}
            </p>

            <p>
              <b>Doctor:</b> {selectedPrescription.doctorName}
            </p>

            <p>
              <b>Status:</b>{" "}
              <span className={`status-badge ${selectedPrescription.status}`}>
                {selectedPrescription.status}
              </span>
            </p>

            <p>
              <b>Diagnosis:</b> {selectedPrescription.diagnosisNotes}
            </p>

            <p>
              <b>Advice:</b> {selectedPrescription.advice || "-"}
            </p>
          </div>

          <div className="table-wrapper">
            <h3>Prescribed Medicine List</h3>

            <table>
              <thead>
                <tr>
                  <th>Prescribed Medicine</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Duration</th>
                  <th>Instructions</th>
                </tr>
              </thead>

              <tbody>
                {selectedPrescription.items.length === 0 ? (
                  <tr>
                    <td colSpan="5">No medicine items found.</td>
                  </tr>
                ) : (
                  selectedPrescription.items.map((item) => (
                    <tr key={item.prescriptionItemId}>
                      <td>{item.medicineName}</td>
                      <td>{item.dosage || "-"}</td>
                      <td>{item.frequency || "-"}</td>
                      <td>{item.duration || "-"}</td>
                      <td>{item.instructions || "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <form onSubmit={issueMedicines} className="doctor-form">
            <h3>Medicine Issue Items</h3>

            {issueData.items.map((item, index) => (
              <div className="issue-row" key={index}>
                <select
                  name="medicineId"
                  value={item.medicineId}
                  onChange={(e) => handleItemChange(index, e)}
                >
                  <option value="">Manual Medicine</option>

                  {medicines.map((medicine) => (
                    <option
                      key={medicine.medicineId}
                      value={medicine.medicineId}
                    >
                      {medicine.medicineName} | Stock:{" "}
                      {medicine.stockQuantity} | Rs. {medicine.unitPrice}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  name="medicineName"
                  value={item.medicineName}
                  onChange={(e) => handleItemChange(index, e)}
                  placeholder="Medicine name"
                />

                <input
                  type="number"
                  name="quantity"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(index, e)}
                  placeholder="Qty"
                />

                <input
                  type="number"
                  name="unitPrice"
                  value={item.unitPrice}
                  onChange={(e) => handleItemChange(index, e)}
                  placeholder="Unit price"
                />

                <strong>
                  Rs.{" "}
                  {(
                    (parseInt(item.quantity) || 0) *
                    (parseFloat(item.unitPrice) || 0)
                  ).toFixed(2)}
                </strong>

                <button
                  type="button"
                  className="delete-btn"
                  onClick={() => removeIssueItem(index)}
                >
                  X
                </button>
              </div>
            ))}

            <div className="form-group">
              <label>Pharmacy Notes</label>
              <textarea
                name="notes"
                value={issueData.notes}
                onChange={handleIssueChange}
                rows="3"
                placeholder="Optional pharmacy notes"
              ></textarea>
            </div>

            <h3>Total Amount: Rs. {getTotalAmount().toFixed(2)}</h3>

            <div className="form-buttons">
              <button type="button" className="clear-btn" onClick={addIssueItem}>
                Add Medicine
              </button>

              <button type="submit">Issue Medicines</button>
            </div>
          </form>
        </div>
      )}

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

export default PharmacyPrescriptions;