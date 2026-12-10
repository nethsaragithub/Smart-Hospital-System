import { useNavigate } from "react-router-dom";
import {
  FileText,
  PackageCheck,
  BellRing,
  ClipboardList,
  Pill,
} from "lucide-react";
import PharmacyLayout from "../components/PharmacyLayout";

function PharmacyDashboard() {
  const navigate = useNavigate();
  const fullName = localStorage.getItem("fullName");

  return (
    <PharmacyLayout
      title="Pharmacy Dashboard"
      subtitle={`Welcome, ${fullName}. Manage prescriptions, medicine issue and reports.`}
    >
      <section className="quick-actions">
        <div
          className="quick-action-card"
          onClick={() => navigate("/pharmacy-prescriptions")}
        >
          <FileText size={26} />
          <div>
            <h3>Prescriptions</h3>
            <p>View doctor prescriptions</p>
          </div>
        </div>

        <div
          className="quick-action-card"
          onClick={() => navigate("/pharmacy-mark-ready")}
        >
          <BellRing size={26} />
          <div>
            <h3>Mark Ready</h3>
            <p>Notify patient medicine is ready</p>
          </div>
        </div>

        <div
          className="quick-action-card"
          onClick={() => navigate("/pharmacy-issue-medicines")}
        >
          <PackageCheck size={26} />
          <div>
            <h3>Issue Medicines</h3>
            <p>Issue medicines and update stock</p>
          </div>
        </div>

        <div
          className="quick-action-card"
          onClick={() => navigate("/pharmacy-reports")}
        >
          <ClipboardList size={26} />
          <div>
            <h3>Medicine Reports</h3>
            <p>View and print reports</p>
          </div>
        </div>

        <div
          className="quick-action-card"
          onClick={() => navigate("/pharmacy-inventory")}
        >
          <Pill size={26} />
          <div>
            <h3>Inventory</h3>
            <p>View medicine stock</p>
          </div>
        </div>
      </section>
    </PharmacyLayout>
  );
}

export default PharmacyDashboard;