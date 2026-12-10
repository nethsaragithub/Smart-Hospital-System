import { useEffect, useState } from "react";
import api from "../services/api";
import AdminLayout from "../components/AdminLayout";

function ManagePharmacyStaff() {
  const [staffList, setStaffList] = useState([]);
  const [message, setMessage] = useState("");
  const [editingStaffId, setEditingStaffId] = useState(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    staffNumber: "",
    branchName: "",
  });

  const loadPharmacyStaff = async () => {
    try {
      const response = await api.get("/AdminPharmacyStaff");
      setStaffList(response.data);
    } catch {
      setMessage("Unable to load pharmacy staff.");
    }
  };

  useEffect(() => {
    loadPharmacyStaff();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const clearForm = () => {
    setEditingStaffId(null);
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      password: "",
      staffNumber: "",
      branchName: "",
    });
  };

  const savePharmacyStaff = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      if (editingStaffId) {
        await api.put(`/AdminPharmacyStaff/${editingStaffId}`, {
          fullName: formData.fullName,
          phone: formData.phone,
          staffNumber: formData.staffNumber,
          branchName: formData.branchName,
        });

        setMessage("Pharmacy staff updated successfully.");
      } else {
        await api.post("/AdminPharmacyStaff", {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          staffNumber: formData.staffNumber,
          branchName: formData.branchName,
        });

        setMessage("Pharmacy staff added successfully.");
      }

      clearForm();
      loadPharmacyStaff();
    } catch (error) {
      if (error.response) {
        setMessage(error.response.data.message || "Operation failed.");
      } else {
        setMessage("Cannot connect to backend API.");
      }
    }
  };

  const editStaff = (staff) => {
    setEditingStaffId(staff.pharmacyStaffId);

    setFormData({
      fullName: staff.fullName,
      email: staff.email,
      phone: staff.phone || "",
      password: "",
      staffNumber: staff.staffNumber || "",
      branchName: staff.branchName || "",
    });
  };

  const activateStaff = async (pharmacyStaffId) => {
    try {
      await api.patch(`/AdminPharmacyStaff/${pharmacyStaffId}/activate`);
      setMessage("Pharmacy staff activated successfully.");
      loadPharmacyStaff();
    } catch {
      setMessage("Unable to activate pharmacy staff.");
    }
  };

  const deactivateStaff = async (pharmacyStaffId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to deactivate this pharmacy staff account?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/AdminPharmacyStaff/${pharmacyStaffId}`);
      setMessage("Pharmacy staff deactivated successfully.");
      loadPharmacyStaff();
    } catch {
      setMessage("Unable to deactivate pharmacy staff.");
    }
  };

  return (
    <AdminLayout
      title="Manage Pharmacy Staff"
      subtitle="Add, update, activate and deactivate pharmacy staff accounts."
    >
      {message && <p className="message">{message}</p>}

      <div className="form-card">
        <h2>{editingStaffId ? "Update Pharmacy Staff" : "Add Pharmacy Staff"}</h2>

        <form onSubmit={savePharmacyStaff} className="doctor-form">
          <div className="form-row">
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter staff name"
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
                disabled={editingStaffId !== null}
              />
            </div>

            {!editingStaffId && (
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
              <label>Staff Number</label>
              <input
                type="text"
                name="staffNumber"
                value={formData.staffNumber}
                onChange={handleChange}
                placeholder="PH001"
              />
            </div>

            <div className="form-group">
              <label>Branch Name</label>
              <input
                type="text"
                name="branchName"
                value={formData.branchName}
                onChange={handleChange}
                placeholder="Main Hospital Pharmacy"
              />
            </div>
          </div>

          <div className="form-buttons">
            <button type="submit">
              {editingStaffId ? "Update Staff" : "Add Staff"}
            </button>

            <button type="button" className="clear-btn" onClick={clearForm}>
              Clear
            </button>
          </div>
        </form>
      </div>

      <div className="table-card">
        <h2>Pharmacy Staff List</h2>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Staff Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Staff Number</th>
                <th>Branch</th>
                <th>Account</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {staffList.length === 0 ? (
                <tr>
                  <td colSpan="7">No pharmacy staff found.</td>
                </tr>
              ) : (
                staffList.map((staff) => (
                  <tr key={staff.pharmacyStaffId}>
                    <td>
                      <b>{staff.fullName}</b>
                      <br />
                      <small>{staff.branchName || "-"}</small>
                    </td>

                    <td>{staff.email}</td>
                    <td>{staff.phone || "-"}</td>
                    <td>{staff.staffNumber}</td>
                    <td>{staff.branchName || "-"}</td>

                    <td>
                      <span
                        className={`status-badge ${
                          staff.isActive ? "CheckedIn" : "Cancelled"
                        }`}
                      >
                        {staff.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button onClick={() => editStaff(staff)}>Edit</button>

                        <button
                          className="approve-btn"
                          onClick={() => activateStaff(staff.pharmacyStaffId)}
                        >
                          Activate
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => deactivateStaff(staff.pharmacyStaffId)}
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

export default ManagePharmacyStaff;