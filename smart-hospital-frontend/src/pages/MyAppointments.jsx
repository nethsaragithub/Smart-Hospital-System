import { useEffect, useState } from "react";
import api from "../services/api";
import PatientLayout from "../components/PatientLayout";

function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState("");

  const loadMyAppointments = async () => {
    try {
      const response = await api.get("/PatientAppointments/my-appointments");
      setAppointments(response.data);
    } catch {
      setMessage("Unable to load appointments.");
    }
  };

  useEffect(() => {
    loadMyAppointments();
  }, []);

  return (
    <PatientLayout
      title="My Appointments / QR Code"
      subtitle="View appointment history and QR code after admin approval."
    >
      {message && <p className="message">{message}</p>}

      <div className="table-card">
        <h2>My Appointments</h2>

        <div className="appointment-grid">
          {appointments.length === 0 ? (
            <p>No appointments found.</p>
          ) : (
            appointments.map((appointment) => (
              <div className="appointment-card" key={appointment.appointmentId}>
                <div>
                  <h3>{appointment.appointmentNo}</h3>

                  <p>
                    <b>Doctor:</b> {appointment.doctorName}
                  </p>

                  <p>
                    <b>Specialization:</b> {appointment.specialization}
                  </p>

                  <p>
                    <b>Date:</b>{" "}
                    {appointment.appointmentDate
                      ? appointment.appointmentDate.substring(0, 10)
                      : "-"}
                  </p>

                  <p>
                    <b>Time:</b> {appointment.timeSlot}
                  </p>

                  <p>
                    <b>Queue No:</b> {appointment.queueNumber || "-"}
                  </p>

                  <p>
                    <b>Status:</b>{" "}
                    <span className={`status-badge ${appointment.status}`}>
                      {appointment.status}
                    </span>
                  </p>

                  <p>
                    <b>Symptoms:</b> {appointment.symptoms || "-"}
                  </p>

                  {appointment.status === "Pending" && (
                    <p>
                      <b>Note:</b> Waiting for admin approval.
                    </p>
                  )}

                  {appointment.status === "Approved" && (
                    <p>
                      <b>Note:</b> Appointment approved. Please bring your QR
                      code to the hospital.
                    </p>
                  )}

                  {appointment.status === "CheckedIn" && (
                    <p>
                      <b>Note:</b> You have been checked in at reception.
                    </p>
                  )}

                  {appointment.status === "Completed" && (
                    <p>
                      <b>Note:</b> Consultation completed.
                    </p>
                  )}
                </div>

                <div className="qr-box">
                  {appointment.qrCodeBase64 ? (
                    <>
                      <img
                        src={appointment.qrCodeBase64}
                        alt="Appointment QR"
                      />
                      <p>Scan at reception</p>
                    </>
                  ) : (
                    <p>QR code will be available after admin approval.</p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </PatientLayout>
  );
}

export default MyAppointments;