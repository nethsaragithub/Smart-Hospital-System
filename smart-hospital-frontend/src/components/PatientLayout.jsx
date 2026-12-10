import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarPlus,
  QrCode,
  Bell,
  Settings,
  LogOut,
  HeartPulse,
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";

function PatientLayout({ children, title, subtitle }) {
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.clear();
    navigate("/login", { replace: true });
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="hospital-layout patient-theme">
      <aside className="hospital-sidebar patient-sidebar">
        <div className="hospital-logo">
          <div className="logo-icon">
            <HeartPulse size={28} />
          </div>
          <div>
            <h2>Patient Portal</h2>
            <p>SmartCare Hospital</p>
          </div>
        </div>

        <nav className="sidebar-menu">
          <button
            className={isActive("/patient-dashboard") ? "active" : ""}
            onClick={() => navigate("/patient-dashboard")}
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>

          <button
            className={isActive("/book-appointment") ? "active" : ""}
            onClick={() => navigate("/book-appointment")}
          >
            <CalendarPlus size={20} />
            Book Appointment
          </button>

          <button
            className={isActive("/my-appointments") ? "active" : ""}
            onClick={() => navigate("/my-appointments")}
          >
            <QrCode size={20} />
            My Appointments / QR
          </button>

          <button
            className={isActive("/patient-notifications") ? "active" : ""}
            onClick={() => navigate("/patient-notifications")}
          >
            <Bell size={20} />
            Notifications
          </button>

          <button
            className={isActive("/profile-settings") ? "active" : ""}
            onClick={() => navigate("/profile-settings")}
          >
            <Settings size={20} />
            Profile Settings
          </button>
        </nav>

        <button className="sidebar-logout" onClick={logout}>
          <LogOut size={20} />
          Logout
        </button>
      </aside>

      <main className="hospital-main">
        <header className="hospital-topbar">
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>

          <div className="topbar-actions">
            <ThemeToggle />
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}

export default PatientLayout;
