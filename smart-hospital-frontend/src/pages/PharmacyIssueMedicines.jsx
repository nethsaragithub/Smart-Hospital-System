import { useEffect, useState } from "react";
import api from "../services/api";
import PharmacyLayout from "../components/PharmacyLayout";

function PharmacyIssueMedicines() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [medicines, setMedicines] = useState([]);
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

  useEffect(() => {
    loadPrescriptions();
    loadMedicines();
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
    } catch (error) {
      if (error.response) {
        setMessage(error.response.data.message || "Medicine issue failed.");
      } else {
        setMessage("Cannot connect to backend API.");
      }
    }
  };

  return (
    <PharmacyLayout
      title="Issue Medicines"
      subtitle="Select a prescription, issue medicines and update stock."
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
                      <button
                        disabled={prescription.status === "Issued"}
                        onClick={() => selectPrescription(prescription)}
                      >
                        {prescription.status === "Issued"
                          ? "Issued"
                          : "Issue Medicines"}
                      </button>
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
    </PharmacyLayout>
  );
}

export default PharmacyIssueMedicines;