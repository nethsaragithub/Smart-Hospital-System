import { useEffect, useState } from "react";
import api from "../services/api";
import PharmacyLayout from "../components/PharmacyLayout";

function PharmacyMarkReady() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [message, setMessage] = useState("");

  const loadPrescriptions = async () => {
    try {
      const response = await api.get("/Pharmacy/prescriptions");
      setPrescriptions(response.data);
    } catch {
      setMessage("Unable to load prescriptions.");
    }
  };

  useEffect(() => {
    loadPrescriptions();
  }, []);

  const markPrescriptionReady = async (prescriptionId) => {
    try {
      await api.patch(`/Pharmacy/prescriptions/${prescriptionId}/ready`);
      setMessage("Medicine marked as ready. Patient notification created.");
      loadPrescriptions();
    } catch (error) {
      if (error.response) {
        setMessage(error.response.data.message || "Unable to mark as ready.");
      } else {
        setMessage("Cannot connect to backend API.");
      }
    }
  };

  return (
    <PharmacyLayout
      title="Mark Medicine Ready"
      subtitle="Mark prepared prescriptions as ready and notify patients."
    >
      {message && <p className="message">{message}</p>}

      <div className="table-card">
        <h2>Prescriptions Waiting for Preparation</h2>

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
                        className="approve-btn"
                        disabled={
                          prescription.status === "Ready" ||
                          prescription.status === "Issued"
                        }
                        onClick={() =>
                          markPrescriptionReady(prescription.prescriptionId)
                        }
                      >
                        {prescription.status === "Ready"
                          ? "Ready"
                          : prescription.status === "Issued"
                          ? "Issued"
                          : "Mark Ready"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PharmacyLayout>
  );
}

export default PharmacyMarkReady;