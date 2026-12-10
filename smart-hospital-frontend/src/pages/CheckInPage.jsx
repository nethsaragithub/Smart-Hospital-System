import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import api from "../services/api";
import AdminLayout from "../components/AdminLayout";

function CheckInPage() {
  const scannerRef = useRef(null);

  const [qrText, setQrText] = useState("");
  const [appointment, setAppointment] = useState(null);
  const [message, setMessage] = useState("");

  const [paymentData, setPaymentData] = useState({
    paymentStatus: "Paid",
    paymentMethod: "Cash at Hospital",
  });

  const searchAppointment = async (textValue) => {
    setMessage("");
    setAppointment(null);

    if (!textValue) {
      setMessage("Please scan QR code or enter appointment number.");
      return;
    }

    try {
      const response = await api.post("/AdminCheckIn/search", {
        qrTextOrAppointmentNo: textValue,
      });

      setAppointment(response.data);
      setMessage("Appointment loaded successfully.");
    } catch (error) {
      if (error.response) {
        setMessage(error.response.data.message || "Appointment not found.");
      } else {
        setMessage("Cannot connect to backend API.");
      }
    }
  };

  useEffect(() => {
    scannerRef.current = new Html5QrcodeScanner(
      "qr-reader",
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
      },
      false
    );

    scannerRef.current.render(
      (decodedText) => {
        setQrText(decodedText);
        searchAppointment(decodedText);

        if (scannerRef.current) {
          scannerRef.current.clear().catch(() => {});
        }
      },
      () => {}
    );

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {});
      }
    };
  }, []);

  const handlePaymentChange = (e) => {
    setPaymentData({
      ...paymentData,
      [e.target.name]: e.target.value,
    });
  };

  const checkInPatient = async () => {
    if (!appointment) {
      setMessage("Please load an appointment first.");
      return;
    }

    try {
      await api.patch(`/AdminCheckIn/${appointment.appointmentId}/check-in`, {
        paymentStatus: paymentData.paymentStatus,
        paymentMethod: paymentData.paymentMethod,
      });

      setMessage("Patient checked in successfully.");
      searchAppointment(appointment.appointmentNo);
    } catch (error) {
      if (error.response) {
        setMessage(error.response.data.message || "Check-in failed.");
      } else {
        setMessage("Cannot connect to backend API.");
      }
    }
  };

  return (
    <AdminLayout
      title="QR Scan / Patient Check-In"
      subtitle="Scan patient QR code, verify appointment details, confirm payment and check in."
    >
      {message && <p className="message">{message}</p>}

      <div className="form-card">
        <h2>QR Scanner</h2>

        <div id="qr-reader" className="qr-reader"></div>

        <div className="form-group">
          <label>QR Text / Appointment Number</label>
          <input
            type="text"
            value={qrText}
            onChange={(e) => setQrText(e.target.value)}
            placeholder="Example: APP-TEST-0001"
          />
        </div>

        <div className="form-buttons">
          <button type="button" onClick={() => searchAppointment(qrText)}>
            Search Appointment
          </button>
        </div>
      </div>

      {appointment && (
        <div className="form-card">
          <h2>Appointment Details</h2>

          <div className="checkin-details-grid">
            <p><b>Appointment No:</b> {appointment.appointmentNo}</p>
            <p><b>Patient:</b> {appointment.patientName}</p>
            <p><b>Email:</b> {appointment.patientEmail || "-"}</p>
            <p><b>Phone:</b> {appointment.patientPhone || "-"}</p>
            <p><b>Age:</b> {appointment.patientAge || "-"}</p>
            <p><b>Town:</b> {appointment.patientTown || "-"}</p>
            <p><b>Doctor:</b> {appointment.doctorName}</p>
            <p><b>Specialization:</b> {appointment.specialization}</p>
            <p><b>Room Number:</b> {appointment.roomNumber || "Not assigned"}</p>
            <p>
              <b>Date:</b>{" "}
              {appointment.appointmentDate
                ? appointment.appointmentDate.substring(0, 10)
                : "-"}
            </p>
            <p><b>Time:</b> {appointment.timeSlot}</p>
            <p><b>Queue No:</b> {appointment.queueNumber || "-"}</p>
            <p>
              <b>Status:</b>{" "}
              <span className={`status-badge ${appointment.status}`}>
                {appointment.status}
              </span>
            </p>
            <p><b>Payment Method:</b> {appointment.paymentMethod || "-"}</p>
            <p><b>Payment Status:</b> {appointment.paymentStatus}</p>
            <p><b>Symptoms:</b> {appointment.symptoms || "-"}</p>
          </div>

          <h3>Payment Confirmation</h3>

          <div className="form-row">
            <div className="form-group">
              <label>Payment Status</label>
              <select
                name="paymentStatus"
                value={paymentData.paymentStatus}
                onChange={handlePaymentChange}
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>
            </div>

            <div className="form-group">
              <label>Payment Method</label>
              <select
                name="paymentMethod"
                value={paymentData.paymentMethod}
                onChange={handlePaymentChange}
              >
                <option value="Cash at Hospital">Cash at Hospital</option>
                <option value="Card Payment Demo">Card Payment Demo</option>
                <option value="Online Payment Demo">Online Payment Demo</option>
              </select>
            </div>
          </div>

          <div className="form-buttons">
            <button type="button" onClick={checkInPatient}>
              Confirm Payment & Check-In
            </button>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default CheckInPage;