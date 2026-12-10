import { useEffect, useState } from "react";
import api from "../services/api";
import AdminLayout from "../components/AdminLayout";

function ManageAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState("");
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const loadAppointments = async () => {
    try {
      const response = await api.get("/AdminAppointments");
      setAppointments(response.data);
    } catch {
      setMessage("Unable to load appointments.");
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const updateStatus = async (appointmentId, status) => {
    try {
      const response = await api.patch(`/AdminAppointments/${appointmentId}/status`, {
        status: status,
      });

      setMessage(
        response.data?.message || `Appointment status updated to ${status}.`
      );
      loadAppointments();
    } catch (error) {
      if (error.response) {
        setMessage(error.response.data.message || "Unable to update status.");
      } else {
        setMessage("Cannot connect to backend API.");
      }
    }
  };

  const filteredAppointments = appointments.filter((appointment) => {
    const text = searchText.toLowerCase();

    const matchesSearch =
      appointment.appointmentNo.toLowerCase().includes(text) ||
      appointment.patientName.toLowerCase().includes(text) ||
      appointment.doctorName.toLowerCase().includes(text) ||
      appointment.specialization.toLowerCase().includes(text);

    const matchesStatus =
      statusFilter === "All" || appointment.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <AdminLayout
      title="Manage Appointments"
      subtitle="View, search, approve and control hospital appointment statuses."
    >
      {message && <p className="message">{message}</p>}

      <div className="form-card">
        <h2>Appointment Filter</h2>

        <div className="form-row">
          <div className="form-group">
            <label>Search</label>
            <input
              type="text"
              placeholder="Search appointment, patient, doctor..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Status Filter</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="CheckedIn">CheckedIn</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="form-group">
            <label>Total Results</label>
            <input value={filteredAppointments.length} readOnly />
          </div>
        </div>
      </div>

      <div className="table-card">
        <h2>Appointment List</h2>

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
                <th>Prescription</th>
                <th>Symptoms</th>
                <th>Change Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan="11">No appointments found.</td>
                </tr>
              ) : (
                filteredAppointments.map((appointment) => (
                  <tr key={appointment.appointmentId}>
                    <td>{appointment.appointmentNo}</td>

                    <td>
                      <b>{appointment.patientName}</b>
                      <br />
                      <small>{appointment.patientPhone || "-"}</small>
                    </td>

                    <td>{appointment.doctorName}</td>
                    <td>{appointment.specialization}</td>

                    <td>
                      {appointment.appointmentDate
                        ? appointment.appointmentDate.substring(0, 10)
                        : "-"}
                    </td>

                    <td>{appointment.timeSlot}</td>
                    <td>{appointment.queueNumber || "-"}</td>

                    <td>
                      <span className={`status-badge ${appointment.status}`}>
                        {appointment.status}
                      </span>
                    </td>

                    <td>{appointment.hasPrescription ? "Created" : "Not Created"}</td>

                    <td>{appointment.symptoms || "-"}</td>

                    <td>
                      <select
                        value={appointment.status}
                        onChange={(e) =>
                          updateStatus(appointment.appointmentId, e.target.value)
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="CheckedIn">CheckedIn</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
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

export default ManageAppointments;
