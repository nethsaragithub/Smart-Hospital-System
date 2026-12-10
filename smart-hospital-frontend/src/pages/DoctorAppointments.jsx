import { useEffect, useState } from "react";
import api from "../services/api";
import DoctorLayout from "../components/DoctorLayout";

function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [message, setMessage] = useState("");

  const [prescription, setPrescription] = useState({
    diagnosisNotes: "",
    advice: "",
    items: [
      {
        medicineName: "",
        dosage: "",
        frequency: "",
        duration: "",
        instructions: "",
      },
    ],
  });

  const loadAppointments = async () => {
    try {
      const response = await api.get("/DoctorAppointments/my-appointments");
      setAppointments(response.data);
    } catch {
      setMessage("Unable to load doctor appointments.");
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const selectAppointment = (appointment) => {
    setSelectedAppointment(appointment);
    setMessage("");

    setPrescription({
      diagnosisNotes: "",
      advice: "",
      items: [
        {
          medicineName: "",
          dosage: "",
          frequency: "",
          duration: "",
          instructions: "",
        },
      ],
    });
  };

  const markPatientPresent = async (appointmentId) => {
    try {
      await api.patch(`/DoctorAppointments/${appointmentId}/mark-present`);

      setMessage("Patient marked as present.");
      loadAppointments();
    } catch (error) {
      if (error.response) {
        setMessage(
          error.response.data.message || "Unable to mark patient as present."
        );
      } else {
        setMessage("Cannot connect to backend API.");
      }
    }
  };

  const handlePrescriptionChange = (e) => {
    setPrescription({
      ...prescription,
      [e.target.name]: e.target.value,
    });
  };

  const handleItemChange = (index, e) => {
    const updatedItems = [...prescription.items];

    updatedItems[index][e.target.name] = e.target.value;

    setPrescription({
      ...prescription,
      items: updatedItems,
    });
  };

  const addMedicineRow = () => {
    setPrescription({
      ...prescription,
      items: [
        ...prescription.items,
        {
          medicineName: "",
          dosage: "",
          frequency: "",
          duration: "",
          instructions: "",
        },
      ],
    });
  };

  const removeMedicineRow = (index) => {
    const updatedItems = prescription.items.filter((_, i) => i !== index);

    setPrescription({
      ...prescription,
      items:
        updatedItems.length > 0
          ? updatedItems
          : [
              {
                medicineName: "",
                dosage: "",
                frequency: "",
                duration: "",
                instructions: "",
              },
            ],
    });
  };

  const createPrescription = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!selectedAppointment) {
      setMessage("Please select an appointment first.");
      return;
    }

    if (selectedAppointment.hasPrescription) {
      setMessage("Prescription already created for this appointment.");
      return;
    }

    if (!prescription.diagnosisNotes) {
      setMessage("Diagnosis notes are required.");
      return;
    }

    const validItems = prescription.items.filter(
      (item) => item.medicineName.trim() !== ""
    );

    if (validItems.length === 0) {
      setMessage("Please add at least one medicine.");
      return;
    }

    try {
      await api.post(
        `/DoctorAppointments/${selectedAppointment.appointmentId}/prescription`,
        {
          diagnosisNotes: prescription.diagnosisNotes,
          advice: prescription.advice,
          items: validItems,
        }
      );

      setMessage("E-Prescription created successfully and sent to pharmacy.");

      setSelectedAppointment(null);

      setPrescription({
        diagnosisNotes: "",
        advice: "",
        items: [
          {
            medicineName: "",
            dosage: "",
            frequency: "",
            duration: "",
            instructions: "",
          },
        ],
      });

      loadAppointments();
    } catch (error) {
      if (error.response) {
        setMessage(
          error.response.data.message || "Prescription creation failed."
        );
      } else {
        setMessage("Cannot connect to backend API.");
      }
    }
  };

  return (
    <DoctorLayout
      title="Doctor Appointments"
      subtitle="View assigned appointments, mark patients as present and create e-prescriptions."
    >
      {message && <p className="message">{message}</p>}

      <div className="table-card">
        <h2>My Appointment List</h2>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Appointment No</th>
                <th>Patient</th>
                <th>Date</th>
                <th>Time</th>
                <th>Queue</th>
                <th>Status</th>
                <th>Prescription</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan="8">No appointments found.</td>
                </tr>
              ) : (
                appointments.map((appointment) => (
                  <tr key={appointment.appointmentId}>
                    <td>{appointment.appointmentNo}</td>

                    <td>
                      <b>{appointment.patientName}</b>
                      <br />
                      <small>{appointment.patientPhone || "-"}</small>
                    </td>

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

                    <td>
                      {appointment.hasPrescription ? "Created" : "Not Created"}
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button onClick={() => selectAppointment(appointment)}>
                          Select
                        </button>

                        <button
                          className="approve-btn"
                          disabled={
                            appointment.status === "Completed" ||
                            appointment.status === "Cancelled" ||
                            appointment.status === "Pending"
                          }
                          onClick={() =>
                            markPatientPresent(appointment.appointmentId)
                          }
                        >
                          Mark Present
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

      {selectedAppointment && (
        <div className="form-card">
          <h2>Create E-Prescription</h2>

          <div className="patient-info-box">
            <h3>Selected Patient Details</h3>

            <p>
              <b>Appointment No:</b> {selectedAppointment.appointmentNo}
            </p>

            <p>
              <b>Patient:</b> {selectedAppointment.patientName}
            </p>

            <p>
              <b>Email:</b> {selectedAppointment.patientEmail || "-"}
            </p>

            <p>
              <b>Phone:</b> {selectedAppointment.patientPhone || "-"}
            </p>

            <p>
              <b>Gender:</b> {selectedAppointment.gender || "-"}
            </p>

            <p>
              <b>DOB:</b>{" "}
              {selectedAppointment.dateOfBirth
                ? selectedAppointment.dateOfBirth.substring(0, 10)
                : "-"}
            </p>

            <p>
              <b>Blood Group:</b> {selectedAppointment.bloodGroup || "-"}
            </p>

            <p>
              <b>Appointment Date:</b>{" "}
              {selectedAppointment.appointmentDate
                ? selectedAppointment.appointmentDate.substring(0, 10)
                : "-"}
            </p>

            <p>
              <b>Time Slot:</b> {selectedAppointment.timeSlot}
            </p>

            <p>
              <b>Queue No:</b> {selectedAppointment.queueNumber || "-"}
            </p>

            <p>
              <b>Status:</b>{" "}
              <span className={`status-badge ${selectedAppointment.status}`}>
                {selectedAppointment.status}
              </span>
            </p>

            <p>
              <b>Symptoms:</b> {selectedAppointment.symptoms || "-"}
            </p>

            <p>
              <b>Medical Notes:</b> {selectedAppointment.medicalNotes || "-"}
            </p>
          </div>

          {selectedAppointment.hasPrescription ? (
            <p className="message">
              Prescription already created for this appointment.
            </p>
          ) : (
            <form onSubmit={createPrescription} className="doctor-form">
              <div className="form-group">
                <label>Diagnosis Notes</label>
                <textarea
                  name="diagnosisNotes"
                  value={prescription.diagnosisNotes}
                  onChange={handlePrescriptionChange}
                  rows="4"
                  placeholder="Enter diagnosis notes"
                ></textarea>
              </div>

              <div className="form-group">
                <label>Advice</label>
                <textarea
                  name="advice"
                  value={prescription.advice}
                  onChange={handlePrescriptionChange}
                  rows="3"
                  placeholder="Example: Take rest, drink more water"
                ></textarea>
              </div>

              <h3>Medicine Items</h3>

              {prescription.items.map((item, index) => (
                <div className="medicine-row" key={index}>
                  <input
                    type="text"
                    name="medicineName"
                    value={item.medicineName}
                    onChange={(e) => handleItemChange(index, e)}
                    placeholder="Medicine name"
                  />

                  <input
                    type="text"
                    name="dosage"
                    value={item.dosage}
                    onChange={(e) => handleItemChange(index, e)}
                    placeholder="Dosage"
                  />

                  <input
                    type="text"
                    name="frequency"
                    value={item.frequency}
                    onChange={(e) => handleItemChange(index, e)}
                    placeholder="Frequency"
                  />

                  <input
                    type="text"
                    name="duration"
                    value={item.duration}
                    onChange={(e) => handleItemChange(index, e)}
                    placeholder="Duration"
                  />

                  <input
                    type="text"
                    name="instructions"
                    value={item.instructions}
                    onChange={(e) => handleItemChange(index, e)}
                    placeholder="Instructions"
                  />

                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => removeMedicineRow(index)}
                  >
                    X
                  </button>
                </div>
              ))}

              <div className="form-buttons">
                <button
                  type="button"
                  className="clear-btn"
                  onClick={addMedicineRow}
                >
                  Add Medicine
                </button>

                <button type="submit">Create Prescription</button>
              </div>
            </form>
          )}
        </div>
      )}
    </DoctorLayout>
  );
}

export default DoctorAppointments;
