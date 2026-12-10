import { useEffect, useState } from "react";
import api from "../services/api";
import AdminLayout from "../components/AdminLayout";

function ManageDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [message, setMessage] = useState("");
  const [editingDoctorId, setEditingDoctorId] = useState(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    specialization: "",
    qualification: "",
    experienceYears: "",
    consultationFee: "",
    approvalStatus: "Pending",
    isAvailable: true,
  });

  const loadDoctors = async () => {
    try {
      const response = await api.get("/AdminDoctors");
      setDoctors(response.data);
    } catch {
      setMessage("Unable to load doctors.");
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const clearForm = () => {
    setEditingDoctorId(null);

    setFormData({
      fullName: "",
      email: "",
      phone: "",
      password: "",
      specialization: "",
      qualification: "",
      experienceYears: "",
      consultationFee: "",
      approvalStatus: "Pending",
      isAvailable: true,
    });
  };

  const saveDoctor = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      if (editingDoctorId) {
        await api.put(`/AdminDoctors/${editingDoctorId}`, {
          fullName: formData.fullName,
          phone: formData.phone,
          specialization: formData.specialization,
          qualification: formData.qualification,
          experienceYears: formData.experienceYears
            ? parseInt(formData.experienceYears)
            : null,
          consultationFee: formData.consultationFee
            ? parseFloat(formData.consultationFee)
            : 0,
          isAvailable: formData.isAvailable,
        });

        setMessage("Doctor updated successfully.");
      } else {
        await api.post("/AdminDoctors", {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          specialization: formData.specialization,
          qualification: formData.qualification,
          experienceYears: formData.experienceYears
            ? parseInt(formData.experienceYears)
            : null,
          consultationFee: formData.consultationFee
            ? parseFloat(formData.consultationFee)
            : 0,
          approvalStatus: formData.approvalStatus,
          isAvailable: formData.isAvailable,
        });

        setMessage("Doctor added successfully.");
      }

      clearForm();
      loadDoctors();
    } catch (error) {
      if (error.response) {
        setMessage(error.response.data.message || "Operation failed.");
      } else {
        setMessage("Cannot connect to backend API.");
      }
    }
  };

  const editDoctor = (doctor) => {
    setEditingDoctorId(doctor.doctorId);

    setFormData({
      fullName: doctor.fullName,
      email: doctor.email,
      phone: doctor.phone || "",
      password: "",
      specialization: doctor.specialization,
      qualification: doctor.qualification || "",
      experienceYears: doctor.experienceYears || "",
      consultationFee: doctor.consultationFee || "",
      approvalStatus: doctor.approvalStatus,
      isAvailable: doctor.isAvailable,
    });
  };

  const changeStatus = async (doctorId, status) => {
    try {
      await api.patch(`/AdminDoctors/${doctorId}/status`, {
        approvalStatus: status,
      });

      setMessage(`Doctor ${status} successfully.`);
      loadDoctors();
    } catch {
      setMessage("Unable to update doctor status.");
    }
  };

  const deactivateDoctor = async (doctorId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to deactivate this doctor?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/AdminDoctors/${doctorId}`);
      setMessage("Doctor deactivated successfully.");
      loadDoctors();
    } catch {
      setMessage("Unable to deactivate doctor.");
    }
  };

  return (
    <AdminLayout
      title="Manage Doctors"
      subtitle="Add, update, approve and deactivate doctor accounts."
    >
      {message && <p className="message">{message}</p>}

      <div className="form-card">
        <h2>{editingDoctorId ? "Update Doctor" : "Add New Doctor"}</h2>

        <form onSubmit={saveDoctor} className="doctor-form">
          <div className="form-row">
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter doctor name"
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
                disabled={editingDoctorId !== null}
              />
            </div>

            {!editingDoctorId && (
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
                placeholder="Enter phone number"
              />
            </div>

            <div className="form-group">
              <label>Specialization</label>
              <input
                type="text"
                name="specialization"
                value={formData.specialization}
                onChange={handleChange}
                placeholder="General Physician"
              />
            </div>

            <div className="form-group">
              <label>Qualification</label>
              <input
                type="text"
                name="qualification"
                value={formData.qualification}
                onChange={handleChange}
                placeholder="MBBS, MD"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Experience Years</label>
              <input
                type="number"
                name="experienceYears"
                value={formData.experienceYears}
                onChange={handleChange}
                placeholder="5"
              />
            </div>

            <div className="form-group">
              <label>Consultation Fee</label>
              <input
                type="number"
                name="consultationFee"
                value={formData.consultationFee}
                onChange={handleChange}
                placeholder="2500"
              />
            </div>

            {!editingDoctorId && (
              <div className="form-group">
                <label>Approval Status</label>
                <select
                  name="approvalStatus"
                  value={formData.approvalStatus}
                  onChange={handleChange}
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            )}
          </div>

          <label className="checkbox-label">
            <input
              type="checkbox"
              name="isAvailable"
              checked={formData.isAvailable}
              onChange={handleChange}
            />
            Available for appointments
          </label>

          <div className="form-buttons">
            <button type="submit">
              {editingDoctorId ? "Update Doctor" : "Add Doctor"}
            </button>

            <button type="button" className="clear-btn" onClick={clearForm}>
              Clear
            </button>
          </div>
        </form>
      </div>

      <div className="table-card">
        <h2>Doctor List</h2>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Email</th>
                <th>Specialization</th>
                <th>Fee</th>
                <th>Status</th>
                <th>Available</th>
                <th>Account</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {doctors.length === 0 ? (
                <tr>
                  <td colSpan="8">No doctors found.</td>
                </tr>
              ) : (
                doctors.map((doctor) => (
                  <tr key={doctor.doctorId}>
                    <td>
                      <b>{doctor.fullName}</b>
                      <br />
                      <small>{doctor.phone || "-"}</small>
                    </td>

                    <td>{doctor.email}</td>
                    <td>{doctor.specialization}</td>
                    <td>Rs. {doctor.consultationFee}</td>

                    <td>
                      <span className={`status-badge ${doctor.approvalStatus}`}>
                        {doctor.approvalStatus}
                      </span>
                    </td>

                    <td>{doctor.isAvailable ? "Yes" : "No"}</td>
                    <td>{doctor.isActive ? "Active" : "Inactive"}</td>

                    <td>
                      <div className="action-buttons">
                        <button onClick={() => editDoctor(doctor)}>Edit</button>

                        <button
                          className="approve-btn"
                          onClick={() =>
                            changeStatus(doctor.doctorId, "Approved")
                          }
                        >
                          Approve
                        </button>

                        <button
                          className="reject-btn"
                          onClick={() =>
                            changeStatus(doctor.doctorId, "Rejected")
                          }
                        >
                          Reject
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => deactivateDoctor(doctor.doctorId)}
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

export default ManageDoctors;
