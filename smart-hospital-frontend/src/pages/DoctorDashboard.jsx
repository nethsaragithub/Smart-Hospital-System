import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  ClipboardCheck,
  FileText,
  ShieldCheck,
  TimerReset,
  UserRound,
  Activity,
} from "lucide-react";
import DoctorLayout from "../components/DoctorLayout";

function DoctorDashboard() {
  const navigate = useNavigate();
  const fullName = localStorage.getItem("fullName");

  const quickActions = [
    {
      title: "Appointments",
      text: "Open your assigned visit list and review upcoming patients.",
      icon: CalendarDays,
      accent: "Appointments and patient queue",
    },
    {
      title: "Patient Details",
      text: "Review symptoms, records, and the latest clinical context.",
      icon: UserRound,
      accent: "Symptoms and patient history",
    },
    {
      title: "Mark Present",
      text: "Confirm arrival quickly and keep the consultation flow moving.",
      icon: Activity,
      accent: "Arrival and readiness check",
    },
    {
      title: "E-Prescription",
      text: "Create, finalize, and send prescriptions to pharmacy digitally.",
      icon: FileText,
      accent: "Prescribe with fewer handoffs",
    },
  ];

  const workflowSteps = [
    {
      title: "Review appointment queue",
      text: "Scan today's list, patient timing, and visit priority before consultations begin.",
      icon: CalendarDays,
    },
    {
      title: "Assess patient details",
      text: "Open symptoms, background records, and any relevant appointment notes.",
      icon: ClipboardCheck,
    },
    {
      title: "Complete clinical action",
      text: "Mark attendance, consult, and generate a clear digital prescription.",
      icon: ShieldCheck,
    },
  ];

  const focusItems = [
    "Keep appointment flow moving by confirming patient arrival early.",
    "Use digital prescriptions to reduce delays between consultation and pharmacy issue.",
    "Review patient context before consultation to improve decision speed.",
  ];

  return (
    <DoctorLayout
      title="Doctor Dashboard"
      subtitle={`Welcome, ${fullName}. View appointments, mark patients and create prescriptions.`}
    >
      <section className="doctor-hero-panel">
        <div className="doctor-hero-copy">
          <span className="doctor-hero-kicker">Clinical Workspace</span>
          <h2>Everything you need for today's consultations in one place.</h2>
          <p>
            Move from appointment review to patient assessment and prescription
            handoff without leaving your doctor workflow.
          </p>

          <div className="doctor-hero-actions">
            <button type="button" onClick={() => navigate("/doctor-appointments")}>
              Open Appointment Workspace
            </button>

            <span className="doctor-hero-note">
              <TimerReset size={16} />
              Stay focused on visits, records, and e-prescriptions.
            </span>
          </div>
        </div>

        <div className="doctor-hero-stack">
          <article className="doctor-hero-card">
            <CalendarDays size={20} />
            <div>
              <strong>Appointment Review</strong>
              <p>Check assigned consultations and prepare for the next patient.</p>
            </div>
          </article>

          <article className="doctor-hero-card">
            <FileText size={20} />
            <div>
              <strong>Prescription Handoff</strong>
              <p>Send digital prescriptions clearly to support pharmacy readiness.</p>
            </div>
          </article>
        </div>
      </section>

      <section className="quick-actions doctor-quick-actions">
        {quickActions.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.title}
              type="button"
              className="quick-action-card doctor-action-card"
              onClick={() => navigate("/doctor-appointments")}
            >
              <div className="doctor-action-icon">
                <Icon size={24} />
              </div>

              <div className="doctor-action-copy">
                <div className="doctor-action-top">
                  <h3>{item.title}</h3>
                  <ArrowRight size={18} />
                </div>

                <p>{item.text}</p>
                <span>{item.accent}</span>
              </div>
            </button>
          );
        })}
      </section>

      <section className="doctor-dashboard-grid">
        <div className="doctor-panel">
          <div className="doctor-panel-header">
            <h3>Clinical workflow</h3>
            <p>Follow a simple, reliable path from queue review to prescription completion.</p>
          </div>

          <div className="doctor-workflow-list">
            {workflowSteps.map((step, index) => {
              const Icon = step.icon;

              return (
                <article key={step.title} className="doctor-workflow-item">
                  <div className="doctor-workflow-index">0{index + 1}</div>
                  <div className="doctor-workflow-icon">
                    <Icon size={20} />
                  </div>
                  <div className="doctor-workflow-copy">
                    <h4>{step.title}</h4>
                    <p>{step.text}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="doctor-panel">
          <div className="doctor-panel-header">
            <h3>Today's focus</h3>
            <p>Small reminders that keep the consultation experience efficient and clear.</p>
          </div>

          <div className="doctor-focus-list">
            {focusItems.map((item) => (
              <article key={item} className="doctor-focus-item">
                <span className="doctor-focus-dot" />
                <p>{item}</p>
              </article>
            ))}
          </div>

          <button
            type="button"
            className="doctor-panel-button"
            onClick={() => navigate("/doctor-appointments")}
          >
            Go to Doctor Appointments
          </button>
        </div>
      </section>
    </DoctorLayout>
  );
}

export default DoctorDashboard;
