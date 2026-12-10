import { useEffect, useState } from "react";
import api from "../services/api";
import AdminLayout from "../components/AdminLayout";

function AdminReports() {
  const [summary, setSummary] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [pharmacyIssues, setPharmacyIssues] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [activeReport, setActiveReport] = useState("appointments");
  const [message, setMessage] = useState("");

  const loadReports = async () => {
    try {
      const summaryRes = await api.get("/AdminReports/summary");
      const appointmentsRes = await api.get("/AdminReports/appointments");
      const doctorsRes = await api.get("/AdminReports/doctors");
      const patientsRes = await api.get("/AdminReports/patients");
      const pharmacyRes = await api.get("/AdminReports/pharmacy-issues");
      const lowStockRes = await api.get("/AdminReports/low-stock");

      setSummary(summaryRes.data);
      setAppointments(appointmentsRes.data);
      setDoctors(doctorsRes.data);
      setPatients(patientsRes.data);
      setPharmacyIssues(pharmacyRes.data);
      setLowStock(lowStockRes.data);
    } catch {
      setMessage("Unable to load reports.");
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const printPage = () => {
    window.print();
  };

  return (
    <AdminLayout
      title="Admin Reports Dashboard"
      subtitle="View hospital reports, pharmacy reports and low stock medicine analytics."
    >
      {message && <p className="message">{message}</p>}

      <div className="form-buttons no-print" style={{ marginBottom: "20px" }}>
        <button onClick={printPage}>Print Report</button>
      </div>

      {summary && (
        <div className="dashboard-grid report-summary-grid">
          <div className="dashboard-card">
            <h3>Total Patients</h3>
            <h2>{summary.totalPatients}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Total Doctors</h3>
            <h2>{summary.totalDoctors}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Total Appointments</h3>
            <h2>{summary.totalAppointments}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Completed Appointments</h3>
            <h2>{summary.completedAppointments}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Total Prescriptions</h3>
            <h2>{summary.totalPrescriptions}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Medicine Issues</h3>
            <h2>{summary.totalMedicineIssues}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Low Stock Medicines</h3>
            <h2>{summary.lowStockMedicines}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Pharmacy Amount</h3>
            <h2>Rs. {summary.totalPharmacyAmount}</h2>
          </div>
        </div>
      )}

      <div className="report-tabs no-print">
        <button
          className={activeReport === "appointments" ? "active-tab" : ""}
          onClick={() => setActiveReport("appointments")}
        >
          Appointment Report
        </button>

        <button
          className={activeReport === "doctors" ? "active-tab" : ""}
          onClick={() => setActiveReport("doctors")}
        >
          Doctor Report
        </button>

        <button
          className={activeReport === "patients" ? "active-tab" : ""}
          onClick={() => setActiveReport("patients")}
        >
          Patient Report
        </button>

        <button
          className={activeReport === "pharmacy" ? "active-tab" : ""}
          onClick={() => setActiveReport("pharmacy")}
        >
          Pharmacy Report
        </button>

        <button
          className={activeReport === "lowstock" ? "active-tab" : ""}
          onClick={() => setActiveReport("lowstock")}
        >
          Low Stock Report
        </button>
      </div>

      {activeReport === "appointments" && (
        <div className="table-card report-section">
          <h2>Appointment Report</h2>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Appointment No</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Specialization</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Queue</th>
                  <th>Status</th>
                  <th>Symptoms</th>
                </tr>
              </thead>

              <tbody>
                {appointments.length === 0 ? (
                  <tr>
                    <td colSpan="9">No appointments found.</td>
                  </tr>
                ) : (
                  appointments.map((item) => (
                    <tr key={item.appointmentId}>
                      <td>{item.appointmentNo}</td>
                      <td>{item.patientName}</td>
                      <td>{item.doctorName}</td>
                      <td>{item.specialization}</td>
                      <td>
                        {item.appointmentDate
                          ? item.appointmentDate.substring(0, 10)
                          : "-"}
                      </td>
                      <td>{item.timeSlot}</td>
                      <td>{item.queueNumber || "-"}</td>
                      <td>{item.status}</td>
                      <td>{item.symptoms || "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeReport === "doctors" && (
        <div className="table-card report-section">
          <h2>Doctor Report</h2>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Email</th>
                  <th>Specialization</th>
                  <th>Qualification</th>
                  <th>Experience</th>
                  <th>Fee</th>
                  <th>Status</th>
                  <th>Appointments</th>
                  <th>Completed</th>
                </tr>
              </thead>

              <tbody>
                {doctors.length === 0 ? (
                  <tr>
                    <td colSpan="9">No doctors found.</td>
                  </tr>
                ) : (
                  doctors.map((doctor) => (
                    <tr key={doctor.doctorId}>
                      <td>{doctor.fullName}</td>
                      <td>{doctor.email}</td>
                      <td>{doctor.specialization}</td>
                      <td>{doctor.qualification || "-"}</td>
                      <td>{doctor.experienceYears || 0} years</td>
                      <td>Rs. {doctor.consultationFee}</td>
                      <td>{doctor.approvalStatus}</td>
                      <td>{doctor.totalAppointments}</td>
                      <td>{doctor.completedAppointments}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeReport === "patients" && (
        <div className="table-card report-section">
          <h2>Patient Report</h2>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Gender</th>
                  <th>DOB</th>
                  <th>Blood</th>
                  <th>Address</th>
                  <th>Appointments</th>
                  <th>Account</th>
                </tr>
              </thead>

              <tbody>
                {patients.length === 0 ? (
                  <tr>
                    <td colSpan="9">No patients found.</td>
                  </tr>
                ) : (
                  patients.map((patient) => (
                    <tr key={patient.patientId}>
                      <td>{patient.fullName}</td>
                      <td>{patient.email}</td>
                      <td>{patient.phone || "-"}</td>
                      <td>{patient.gender || "-"}</td>
                      <td>
                        {patient.dateOfBirth
                          ? patient.dateOfBirth.substring(0, 10)
                          : "-"}
                      </td>
                      <td>{patient.bloodGroup || "-"}</td>
                      <td>{patient.address || "-"}</td>
                      <td>{patient.totalAppointments}</td>
                      <td>{patient.isActive ? "Active" : "Inactive"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeReport === "pharmacy" && (
        <div className="table-card report-section">
          <h2>Pharmacy Medicine Issue Report</h2>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Issue ID</th>
                  <th>Appointment No</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Issued By</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {pharmacyIssues.length === 0 ? (
                  <tr>
                    <td colSpan="9">No pharmacy reports found.</td>
                  </tr>
                ) : (
                  pharmacyIssues.map((report) => (
                    <tr key={report.medicineIssueId}>
                      <td>{report.medicineIssueId}</td>
                      <td>{report.appointmentNo}</td>
                      <td>{report.patientName}</td>
                      <td>{report.doctorName}</td>
                      <td>{report.pharmacyStaffName}</td>
                      <td>
                        {report.issueDate
                          ? report.issueDate.substring(0, 10)
                          : "-"}
                      </td>
                      <td>{report.itemCount}</td>
                      <td>Rs. {report.totalAmount}</td>
                      <td>{report.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeReport === "lowstock" && (
        <div className="table-card report-section">
          <h2>Low Stock Medicine Report</h2>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Category</th>
                  <th>Unit Price</th>
                  <th>Stock Qty</th>
                  <th>Reorder Level</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {lowStock.length === 0 ? (
                  <tr>
                    <td colSpan="7">No low stock medicines found.</td>
                  </tr>
                ) : (
                  lowStock.map((medicine) => (
                    <tr key={medicine.medicineId}>
                      <td>{medicine.medicineName}</td>
                      <td>{medicine.category || "-"}</td>
                      <td>Rs. {medicine.unitPrice}</td>
                      <td>{medicine.stockQuantity}</td>
                      <td>{medicine.reorderLevel}</td>
                      <td>
                        {medicine.expiryDate
                          ? medicine.expiryDate.substring(0, 10)
                          : "-"}
                      </td>
                      <td>{medicine.isActive ? "Active" : "Inactive"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminReports;