import { Link } from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle";

function Unauthorized() {
  return (
    <div className="dashboard">
      <div className="auth-theme-toggle inline-page-theme-toggle">
        <ThemeToggle />
      </div>

      <h1>Unauthorized Access</h1>
      <p>You do not have permission to access this page.</p>
      <Link to="/login">Go to Login</Link>
    </div>
  );
}

export default Unauthorized;
