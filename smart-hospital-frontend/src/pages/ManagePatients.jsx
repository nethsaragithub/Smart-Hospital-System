import { useEffect, useState } from "react";
import api from "../services/api";
import AdminLayout from "../components/AdminLayout";

function ManagePatients() {
  const [patients, setPatients] = useState([]);
  const [message, setMessage] = useState("");
  const [editingPatientId, setEditingPatientId] = useState(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    gender: "",
    dateOfBirth: "",
    bloodGroup: "",
    address: "",
    emergencyContact: "",
    medicalNotes: "",
  });

  const loadPatients = async () => {
    try {
      const response = await api.get("/AdminPatients");
      setPatients(response.data);
    } catch {
      setMessage("Unable to load patients.");
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const clearForm = () => {
    setEditingPatientId(null);

    setFormData({
      fullName: "",
      email: "",
      phone: "",
      password: "",
      gender: "",
      dateOfBirth: "",
      bloodGroup: "",
      address: "",
      emergencyContact: "",
      medicalNotes: "",
    });
  };

  const savePatient = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      if (editingPatientId) {
        await api.put(`/AdminPatients/${editingPatientId}`, {
          fullName: formData.fullName,
          phone: formData.phone,
          gender: formData.gender,
          dateOfBirth: formData.dateOfBirth || null,
          bloodGroup: formData.bloodGroup,
          address: formData.address,
          emergencyContact: formData.emergencyContact,
          medicalNotes: formData.medicalNotes,
        });

        setMessage("Patient updated successfully.");
      } else {
        await api.post("/AdminPatients", {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          gender: formData.gender,
          dateOfBirth: formData.dateOfBirth || null,
          bloodGroup: formData.bloodGroup,
          address: formData.address,
          emergencyContact: formData.emergencyContact,
          medicalNotes: formData.medicalNotes,
        });

        setMessage("Patient added successfully.");
      }

      clearForm();
      loadPatients();
    } catch (error) {
      if (error.response) {
        setMessage(error.response.data.message || "Operation failed.");
      } else {
        setMessage("Cannot connect to backend API.");
      }
    }
  };

  const editPatient = (patient) => {
    setEditingPatientId(patient.patientId);

    setFormData({
      fullName: patient.fullName,
      email: patient.email,
      phone: patient.phone || "",
      password: "",
      gender: patient.gender || "",
      dateOfBirth: patient.dateOfBirth
        ? patient.dateOfBirth.substring(0, 10)
        : "",
      bloodGroup: patient.bloodGroup || "",
      address: patient.address || "",
      emergencyContact: patient.emergencyContact || "",
      medicalNotes: patient.medicalNotes || "",
    });
  };

  const deactivatePatient = async (patientId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to deactivate this patient?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/AdminPatients/${patientId}`);
      setMessage("Patient deactivated successfully.");
      loadPatients();
    } catch {
      setMessage("Unable to deactivate patient.");
    }
  };

  const activatePatient = async (patientId) => {
    try {
      await api.patch(`/AdminPatients/${patientId}/activate`);
      setMessage("Patient activated successfully.");
      loadPatients();
    } catch {
      setMessage("Unable to activate patient.");
    }
  };

  return (
    <AdminLayout
      title="Manage Patients"
      subtitle="Add, update, activate and deactivate patient records."
    >
      {message && <p className="message">{message}</p>}

      <div className="form-card">
        <h2>{editingPatientId ? "Update Patient" : "Add New Patient"}</h2>

        <form onSubmit={savePatient} className="doctor-form">
          <div className="form-row">
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter patient name"
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email"
                disabled={editingPatientId !== null}
              />
            </div>

            {!editingPatientId && (
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter password"
                />
              </div>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Phone</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="0771234567"
              />
            </div>

            <div className="form-group">
              <label>Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Date of Birth</label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Blood Group</label>
              <select
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
              >
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>

            <div className="form-group">
              <label>Emergency Contact</label>
              <input
                type="text"
                name="emergencyContact"
                value={formData.emergencyContact}
                onChange={handleChange}
                placeholder="0711234567"
              />
            </div>

            <div className="form-group">
              <label>Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter address"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Medical Notes</label>
            <textarea
              name="medicalNotes"
              value={formData.medicalNotes}
              onChange={handleChange}
              placeholder="Example: Allergic to penicillin"
              rows="3"
            ></textarea>
          </div>

          <div className="form-buttons">
            <button type="submit">
              {editingPatientId ? "Update Patient" : "Add Patient"}
            </button>

            <button type="button" className="clear-btn" onClick={clearForm}>
              Clear
            </button>
          </div>
        </form>
      </div>

      <div className="table-card">
        <h2>Patient List</h2>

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
                <th>Emergency</th>
                <th>Account</th>
                <th>Actions</th>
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
                    <td>
                      <b>{patient.fullName}</b>
                      <br />
                      <small>{patient.address || "-"}</small>
                    </td>

                    <td>{patient.email}</td>
                    <td>{patient.phone || "-"}</td>
                    <td>{patient.gender || "-"}</td>

                    <td>
                      {patient.dateOfBirth
                        ? patient.dateOfBirth.substring(0, 10)
                        : "-"}
                    </td>

                    <td>{patient.bloodGroup || "-"}</td>
                    <td>{patient.emergencyContact || "-"}</td>

                    <td>
                      <span
                        className={`status-badge ${
                          patient.isActive ? "CheckedIn" : "Cancelled"
                        }`}
                      >
                        {patient.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button onClick={() => editPatient(patient)}>
                          Edit
                        </button>

                        <button
                          className="approve-btn"
                          onClick={() => activatePatient(patient.patientId)}
                        >
                          Activate
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => deactivatePatient(patient.patientId)}
                        >
                          Deactivate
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
    </AdminLayout>
  );
}

export default ManagePatients;
