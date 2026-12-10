import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import Login from "./pages/Login";
import PatientRegister from "./pages/PatientRegister";

import AdminDashboard from "./pages/AdminDashboard";
import ManageDoctors from "./pages/ManageDoctors";
import ManagePatients from "./pages/ManagePatients";
import ManagePharmacyStaff from "./pages/ManagePharmacyStaff";
import ManageAppointments from "./pages/ManageAppointments";
import CheckInPage from "./pages/CheckInPage";
import AdminReports from "./pages/AdminReports";

import DoctorDashboard from "./pages/DoctorDashboard";
import DoctorAppointments from "./pages/DoctorAppointments";

import PatientDashboard from "./pages/PatientDashboard";
import BookAppointment from "./pages/BookAppointment";
import MyAppointments from "./pages/MyAppointments";
import PatientNotifications from "./pages/PatientNotifications";
import ProfileSettings from "./pages/ProfileSettings";

import PharmacyDashboard from "./pages/PharmacyDashboard";
import PharmacyPrescriptions from "./pages/PharmacyPrescriptions";
import PharmacyMarkReady from "./pages/PharmacyMarkReady";
import PharmacyIssueMedicines from "./pages/PharmacyIssueMedicines";
import PharmacyReports from "./pages/PharmacyReports";
import PharmacyInventory from "./pages/PharmacyInventory";

import Unauthorized from "./pages/Unauthorized";
import ThemeProvider from "./context/ThemeContext";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route path="/login" element={<Login />} />
          <Route path="/patient-register" element={<PatientRegister />} />
          <Route path="/register" element={<Navigate to="/patient-register" replace />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route
            path="/profile-settings"
            element={
              <ProtectedRoute allowedRoles={["Admin", "Doctor", "Patient", "Pharmacy"]}>
                <ProfileSettings />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manage-doctors"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <ManageDoctors />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manage-patients"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <ManagePatients />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manage-pharmacy-staff"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <ManagePharmacyStaff />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manage-appointments"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <ManageAppointments />
              </ProtectedRoute>
            }
          />

          <Route
            path="/check-in"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <CheckInPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin-reports"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <AdminReports />
              </ProtectedRoute>
            }
          />

          <Route
            path="/doctor-dashboard"
            element={
              <ProtectedRoute allowedRoles={["Doctor"]}>
                <DoctorDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/doctor-appointments"
            element={
              <ProtectedRoute allowedRoles={["Doctor"]}>
                <DoctorAppointments />
              </ProtectedRoute>
            }
          />

          <Route
            path="/patient-dashboard"
            element={
              <ProtectedRoute allowedRoles={["Patient"]}>
                <PatientDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/book-appointment"
            element={
              <ProtectedRoute allowedRoles={["Patient"]}>
                <BookAppointment />
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-appointments"
            element={
              <ProtectedRoute allowedRoles={["Patient"]}>
                <MyAppointments />
              </ProtectedRoute>
            }
          />

          <Route
            path="/patient-notifications"
            element={
              <ProtectedRoute allowedRoles={["Patient"]}>
                <PatientNotifications />
              </ProtectedRoute>
            }
          />

          <Route
            path="/pharmacy-dashboard"
            element={
              <ProtectedRoute allowedRoles={["Pharmacy"]}>
                <PharmacyDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/pharmacy-prescriptions"
            element={
              <ProtectedRoute allowedRoles={["Pharmacy"]}>
                <PharmacyPrescriptions />
              </ProtectedRoute>
            }
          />

          <Route
            path="/pharmacy-mark-ready"
            element={
              <ProtectedRoute allowedRoles={["Pharmacy"]}>
                <PharmacyMarkReady />
              </ProtectedRoute>
            }
          />

          <Route
            path="/pharmacy-issue-medicines"
            element={
              <ProtectedRoute allowedRoles={["Pharmacy"]}>
                <PharmacyIssueMedicines />
              </ProtectedRoute>
            }
          />

          <Route
            path="/pharmacy-reports"
            element={
              <ProtectedRoute allowedRoles={["Pharmacy"]}>
                <PharmacyReports />
              </ProtectedRoute>
            }
          />

          <Route
            path="/pharmacy-inventory"
            element={
              <ProtectedRoute allowedRoles={["Pharmacy"]}>
                <PharmacyInventory />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
