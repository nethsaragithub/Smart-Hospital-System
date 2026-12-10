import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Settings,
  LogOut,
  Stethoscope,
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";

function DoctorLayout({ children, title, subtitle }) {
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.clear();
    navigate("/login", { replace: true });
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="hospital-layout doctor-theme">
      <aside className="hospital-sidebar doctor-sidebar">
        <div className="hospital-logo">
          <div className="logo-icon">
            <Stethoscope size={28} />
          </div>
          <div>
            <h2>Doctor Panel</h2>
            <p>SmartCare Hospital</p>
          </div>
        </div>

        <nav className="sidebar-menu">
          <button
            className={isActive("/doctor-dashboard") ? "active" : ""}
            onClick={() => navigate("/doctor-dashboard")}
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>

          <button
            className={isActive("/doctor-appointments") ? "active" : ""}
            onClick={() => navigate("/doctor-appointments")}
          >
            <CalendarDays size={20} />
            Appointments & E-Prescription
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

export default DoctorLayout;
