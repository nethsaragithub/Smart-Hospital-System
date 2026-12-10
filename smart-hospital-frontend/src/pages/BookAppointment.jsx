import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import PatientLayout from "../components/PatientLayout";

function BookAppointment() {
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    doctorId: "",
    appointmentDate: "",
    timeSlot: "",
    symptoms: "",
    patientAge: "",
    patientTown: "",
    paymentMethod: "Cash at Hospital",
  });

  const loadDoctors = async () => {
    try {
      const response = await api.get("/PatientAppointments/doctors");
      setDoctors(response.data);
    } catch {
      setMessage("Unable to load doctors.");
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const selectDoctor = (doctorId) => {
    setFormData({
      ...formData,
      doctorId: doctorId.toString(),
    });

    setMessage("Doctor selected. Now choose date, time and submit request.");
  };

  const bookAppointment = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!formData.doctorId || !formData.appointmentDate || !formData.timeSlot) {
      setMessage("Please select doctor, appointment date and time slot.");
      return;
    }

    if (!formData.patientAge || !formData.patientTown) {
      setMessage("Please enter age and town.");
      return;
    }

    try {
      await api.post("/PatientAppointments/book", {
        doctorId: parseInt(formData.doctorId),
        appointmentDate: formData.appointmentDate,
        timeSlot: formData.timeSlot,
        symptoms: formData.symptoms,
        patientAge: formData.patientAge ? parseInt(formData.patientAge) : null,
        patientTown: formData.patientTown,
        paymentMethod: formData.paymentMethod,
      });

      setMessage(
        "Appointment request submitted successfully. Please wait for admin approval."
      );

      setFormData({
        doctorId: "",
        appointmentDate: "",
        timeSlot: "",
        symptoms: "",
        patientAge: "",
        patientTown: "",
        paymentMethod: "Cash at Hospital",
      });

      navigate("/my-appointments");
    } catch (error) {
      if (error.response) {
        setMessage(error.response.data.message || "Appointment booking failed.");
      } else {
        setMessage("Cannot connect to backend API.");
      }
    }
  };

  const filteredDoctors = doctors.filter((doctor) => {
    const text = searchText.toLowerCase();

    return (
      doctor.doctorName.toLowerCase().includes(text) ||
      doctor.specialization.toLowerCase().includes(text)
    );
  });

  const getSelectedDoctorName = () => {
    const selectedDoctor = doctors.find(
      (doctor) => doctor.doctorId === parseInt(formData.doctorId)
    );

    if (!selectedDoctor) return "";

    return `${selectedDoctor.doctorName} - ${selectedDoctor.specialization}`;
  };

  return (
    <PatientLayout
      title="Book Appointment"
      subtitle="Search available doctors and submit an appointment request."
    >
      {message && <p className="message">{message}</p>}

      <div className="form-card">
        <h2>Search Available Doctors</h2>

        <div className="form-group">
          <input
            type="text"
            placeholder="Search by doctor name or specialization"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>

        <div className="doctor-search-grid">
          {filteredDoctors.length === 0 ? (
            <p>No doctors found.</p>
          ) : (
            filteredDoctors.map((doctor) => (
              <div className="doctor-search-card" key={doctor.doctorId}>
                <h3>{doctor.doctorName}</h3>

                <p>
                  <b>Specialization:</b> {doctor.specialization}
                </p>

                <p>
                  <b>Qualification:</b> {doctor.qualification || "-"}
                </p>

                <p>
                  <b>Experience:</b> {doctor.experienceYears || 0} years
                </p>

                <p>
                  <b>Consultation Fee:</b> Rs. {doctor.consultationFee}
                </p>

                <button onClick={() => selectDoctor(doctor.doctorId)}>
                  Select Doctor
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="form-card">
        <h2>Appointment Request Form</h2>

        {formData.doctorId && (
          <p>
            <b>Selected Doctor:</b> {getSelectedDoctorName()}
          </p>
        )}

        <form onSubmit={bookAppointment} className="doctor-form">
          <div className="form-row">
            <div className="form-group">
              <label>Doctor</label>
              <select
                name="doctorId"
                value={formData.doctorId}
                onChange={handleChange}
              >
                <option value="">Select Doctor</option>

                {doctors.map((doctor) => (
                  <option key={doctor.doctorId} value={doctor.doctorId}>
                    {doctor.doctorName} - {doctor.specialization}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Appointment Date</label>
              <input
                type="date"
                name="appointmentDate"
                value={formData.appointmentDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Time Slot</label>
              <select
                name="timeSlot"
                value={formData.timeSlot}
                onChange={handleChange}
              >
                <option value="">Select Time Slot</option>
                <option value="09:00 - 09:30">09:00 - 09:30</option>
                <option value="09:30 - 10:00">09:30 - 10:00</option>
                <option value="10:00 - 10:30">10:00 - 10:30</option>
                <option value="10:30 - 11:00">10:30 - 11:00</option>
                <option value="11:00 - 11:30">11:00 - 11:30</option>
                <option value="11:30 - 12:00">11:30 - 12:00</option>
                <option value="14:00 - 14:30">14:00 - 14:30</option>
                <option value="14:30 - 15:00">14:30 - 15:00</option>
                <option value="15:00 - 15:30">15:00 - 15:30</option>
                <option value="15:30 - 16:00">15:30 - 16:00</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Age</label>
              <input
                type="number"
                name="patientAge"
                value={formData.patientAge}
                onChange={handleChange}
                placeholder="Enter age"
              />
            </div>

            <div className="form-group">
              <label>Town</label>
              <input
                type="text"
                name="patientTown"
                value={formData.patientTown}
                onChange={handleChange}
                placeholder="Enter town"
              />
            </div>

            <div className="form-group">
              <label>Payment Method</label>
              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
              >
                <option value="Cash at Hospital">Cash at Hospital</option>
                <option value="Card Payment Demo">Card Payment Demo</option>
                <option value="Online Payment Demo">Online Payment Demo</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Symptoms</label>
            <textarea
              name="symptoms"
              value={formData.symptoms}
              onChange={handleChange}
              placeholder="Example: Fever, headache, cough"
              rows="3"
            ></textarea>
          </div>

          <div className="form-buttons">
            <button type="submit">Submit Appointment Request</button>
          </div>
        </form>
      </div>
    </PatientLayout>
  );
}

export default BookAppointment;