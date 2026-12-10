import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  Stethoscope,
  Pill,
  CalendarDays,
  QrCode,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";

function AdminLayout({ children, title, subtitle }) {
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.clear();
    navigate("/login", { replace: true });
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="hospital-layout">
      <aside className="hospital-sidebar">
        <div className="hospital-logo">
          <div className="logo-icon">
            <Stethoscope size={28} />
          </div>
          <div>
            <h2>SmartCare</h2>
            <p>Hospital System</p>
          </div>
        </div>

        <nav className="sidebar-menu">
          <button
            className={isActive("/admin-dashboard") ? "active" : ""}
            onClick={() => navigate("/admin-dashboard")}
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>

          <button
            className={isActive("/manage-doctors") ? "active" : ""}
            onClick={() => navigate("/manage-doctors")}
          >
            <Stethoscope size={20} />
            Manage Doctors
          </button>

          <button
            className={isActive("/manage-patients") ? "active" : ""}
            onClick={() => navigate("/manage-patients")}
          >
            <UserRound size={20} />
            Manage Patients
          </button>

          <button
            className={isActive("/manage-pharmacy-staff") ? "active" : ""}
            onClick={() => navigate("/manage-pharmacy-staff")}
          >
            <Pill size={20} />
            Pharmacy Staff
          </button>

          <button
            className={isActive("/manage-appointments") ? "active" : ""}
            onClick={() => navigate("/manage-appointments")}
          >
            <CalendarDays size={20} />
            Appointments
          </button>

          <button
            className={isActive("/check-in") ? "active" : ""}
            onClick={() => navigate("/check-in")}
          >
            <QrCode size={20} />
            QR Check-In
          </button>

          <button
            className={isActive("/admin-reports") ? "active" : ""}
            onClick={() => navigate("/admin-reports")}
          >
            <BarChart3 size={20} />
            Reports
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

export default AdminLayout;
