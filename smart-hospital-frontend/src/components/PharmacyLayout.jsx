import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Pill,
  FileText,
  ClipboardList,
  PackageCheck,
  BellRing,
  Settings,
  LogOut,
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";

function PharmacyLayout({ children, title, subtitle }) {
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.clear();
    navigate("/login", { replace: true });
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="hospital-layout pharmacy-theme">
      <aside className="hospital-sidebar pharmacy-sidebar">
        <div className="hospital-logo">
          <div className="logo-icon">
            <Pill size={28} />
          </div>
          <div>
            <h2>Pharmacy</h2>
            <p>SmartCare Hospital</p>
          </div>
        </div>

        <nav className="sidebar-menu">
          <button
            className={isActive("/pharmacy-dashboard") ? "active" : ""}
            onClick={() => navigate("/pharmacy-dashboard")}
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>

          <button
            className={isActive("/pharmacy-prescriptions") ? "active" : ""}
            onClick={() => navigate("/pharmacy-prescriptions")}
          >
            <FileText size={20} />
            Prescriptions
          </button>

          <button
            className={isActive("/pharmacy-mark-ready") ? "active" : ""}
            onClick={() => navigate("/pharmacy-mark-ready")}
          >
            <BellRing size={20} />
            Mark Ready
          </button>

          <button
            className={isActive("/pharmacy-issue-medicines") ? "active" : ""}
            onClick={() => navigate("/pharmacy-issue-medicines")}
          >
            <PackageCheck size={20} />
            Issue Medicines
          </button>

          <button
            className={isActive("/pharmacy-reports") ? "active" : ""}
            onClick={() => navigate("/pharmacy-reports")}
          >
            <ClipboardList size={20} />
            Medicine Reports
          </button>

          <button
            className={isActive("/pharmacy-inventory") ? "active" : ""}
            onClick={() => navigate("/pharmacy-inventory")}
          >
            <Pill size={20} />
            Medicine Inventory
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

export default PharmacyLayout;
