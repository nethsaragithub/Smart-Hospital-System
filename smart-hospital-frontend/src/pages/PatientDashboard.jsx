import { useNavigate } from "react-router-dom";
import {
  CalendarPlus,
  QrCode,
  Bell,
} from "lucide-react";
import PatientLayout from "../components/PatientLayout";

function PatientDashboard() {
  const navigate = useNavigate();
  const fullName = localStorage.getItem("fullName");

  return (
    <PatientLayout
      title="Patient Dashboard"
      subtitle={`Welcome, ${fullName}. Book appointments, view QR code and check notifications.`}
    >
      <section className="quick-actions">
        <div
          className="quick-action-card"
          onClick={() => navigate("/book-appointment")}
        >
          <CalendarPlus size={26} />
          <div>
            <h3>Book Appointment</h3>
            <p>Search doctors and submit a request</p>
          </div>
        </div>

        <div
          className="quick-action-card"
          onClick={() => navigate("/my-appointments")}
        >
          <QrCode size={26} />
          <div>
            <h3>My Appointments / QR</h3>
            <p>View appointment status and QR code</p>
          </div>
        </div>

        <div
          className="quick-action-card"
          onClick={() => navigate("/patient-notifications")}
        >
          <Bell size={26} />
          <div>
            <h3>Notifications</h3>
            <p>Check pharmacy medicine messages</p>
          </div>
        </div>
      </section>
    </PatientLayout>
  );
}

export default PatientDashboard;