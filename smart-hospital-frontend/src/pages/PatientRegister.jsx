import { useEffect, useState } from "react";
import {
  CalendarDays,
  HeartPulse,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle";
import "../styles/auth.css";
import {
  loginPatientWithGoogle,
  loginUserWithPassword,
  registerPatientAccount,
} from "../services/api";
import { getDashboardRoute, persistSession } from "../utils/auth";

const PENDING_PATIENT_REGISTRATION_KEY = "pendingPatientRegistration";

const genderOptions = ["Male", "Female", "Other"];
const bloodGroupOptions = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function readPendingRegistration() {
  try {
    const rawValue = sessionStorage.getItem(PENDING_PATIENT_REGISTRATION_KEY);
    return rawValue ? JSON.parse(rawValue) : null;
  } catch (error) {
    console.error("Unable to read pending patient registration.", error);
    return null;
  }
}

function getErrorMessage(error, fallbackMessage) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.message) {
    return error.message;
  }

  return fallbackMessage;
}

function PatientRegister() {
  const navigate = useNavigate();
  const location = useLocation();

  const pendingGoogleRegistration = readPendingRegistration();
  const requestedMode = location.state?.mode;
  const isGoogleRegistration =
    requestedMode === "google" ||
    (!requestedMode && pendingGoogleRegistration?.mode === "google");

  const [formData, setFormData] = useState({
    fullName:
      location.state?.fullName ||
      (isGoogleRegistration ? pendingGoogleRegistration?.authPayload?.fullName : "") ||
      "",
    email:
      location.state?.email ||
      (isGoogleRegistration ? pendingGoogleRegistration?.authPayload?.email : "") ||
      "",
    password: "",
    phone: "",
    gender: "",
    dateOfBirth: "",
    bloodGroup: "",
    emergencyContact: "",
    address: "",
  });
  const [errors, setErrors] = useState({});
  const [formMessage, setFormMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (token && role) {
      navigate(getDashboardRoute(role), { replace: true });
    }
  }, [navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => ({
      ...current,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const nextErrors = {};
    const today = new Date().toISOString().split("T")[0];
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[0-9+()\-\s]{7,20}$/;

    if (!formData.fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }

    if (!formData.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!emailPattern.test(formData.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!isGoogleRegistration) {
      if (!formData.password.trim()) {
        nextErrors.password = "Password is required.";
      } else if (formData.password.trim().length < 8) {
        nextErrors.password = "Password must be at least 8 characters.";
      }
    }

    if (!formData.phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    } else if (!phonePattern.test(formData.phone.trim())) {
      nextErrors.phone = "Enter a valid phone number.";
    }

    if (!formData.gender) {
      nextErrors.gender = "Please select a gender.";
    }

    if (!formData.dateOfBirth) {
      nextErrors.dateOfBirth = "Date of birth is required.";
    } else if (formData.dateOfBirth > today) {
      nextErrors.dateOfBirth = "Date of birth cannot be in the future.";
    }

    if (!formData.emergencyContact.trim()) {
      nextErrors.emergencyContact = "Emergency contact is required.";
    } else if (!phonePattern.test(formData.emergencyContact.trim())) {
      nextErrors.emergencyContact = "Enter a valid emergency contact number.";
    }

    if (!formData.address.trim()) {
      nextErrors.address = "Address is required.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const completeRegistration = async (event) => {
    event.preventDefault();
    setFormMessage("");
    setSuccessMessage("");

    if (!validateForm()) {
      setFormMessage("Please correct the highlighted fields and try again.");
      return;
    }

    setIsSubmitting(true);

    try {
      const trimmedPayload = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth,
        bloodGroup: formData.bloodGroup,
        emergencyContact: formData.emergencyContact.trim(),
        address: formData.address.trim(),
        password: isGoogleRegistration ? undefined : formData.password,
        authProvider: isGoogleRegistration ? "Google" : "Manual",
        googleCredential: pendingGoogleRegistration?.credential,
      };

      const registrationResponse = await registerPatientAccount(trimmedPayload, {
        token: isGoogleRegistration
          ? pendingGoogleRegistration?.authPayload?.token
          : undefined,
      });

      let authPayload = registrationResponse.data?.token
        ? registrationResponse.data
        : null;

      if (!authPayload && isGoogleRegistration && pendingGoogleRegistration?.credential) {
        const loginResponse = await loginPatientWithGoogle({
          credential: pendingGoogleRegistration.credential,
        });

        authPayload = loginResponse.data;
      }

      if (!authPayload && !isGoogleRegistration) {
        const loginResponse = await loginUserWithPassword({
          email: trimmedPayload.email,
          password: trimmedPayload.password,
        });

        authPayload = loginResponse.data;
      }

      if (!authPayload?.token) {
        throw new Error(
          "Patient registration was saved, but automatic sign-in could not be completed."
        );
      }

      persistSession({
        ...authPayload,
        role: authPayload.role || "Patient",
        fullName: authPayload.fullName || trimmedPayload.fullName,
        email: authPayload.email || trimmedPayload.email,
      });

      sessionStorage.removeItem(PENDING_PATIENT_REGISTRATION_KEY);
      setSuccessMessage(
        isGoogleRegistration
          ? "Patient profile completed. Redirecting to your dashboard..."
          : "Patient account created successfully. Redirecting to your dashboard..."
      );

      window.setTimeout(() => {
        navigate("/patient-dashboard", { replace: true });
      }, 400);
    } catch (error) {
      setFormMessage(
        getErrorMessage(error, "Patient registration could not be completed.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="hospital-auth-page">
      <div className="auth-theme-toggle">
        <ThemeToggle />
      </div>

      <div className="hospital-auth-ambient hospital-auth-ambient-left" />
      <div className="hospital-auth-ambient hospital-auth-ambient-right" />

      <main className="hospital-auth-shell hospital-auth-shell-register">
        <section className="hospital-auth-showcase">
          <div className="hospital-auth-brandmark">
            <div className="hospital-auth-logo">
              <HeartPulse size={28} strokeWidth={2.2} />
            </div>

            <div>
              <span className="hospital-auth-kicker">Patient Registration</span>
              <h1>Complete your patient profile with all the details the hospital needs.</h1>
            </div>
          </div>

          <p className="hospital-auth-lead">
            This registration form collects the essential patient information
            needed for appointments, identification, emergency use, and care
            continuity.
          </p>

          <div className="hospital-auth-highlights">
            <article className="hospital-auth-highlight-card">
              <div className="hospital-auth-highlight-icon">
                <ShieldCheck size={20} strokeWidth={2.2} />
              </div>

              <div>
                <h3>Secure patient setup</h3>
                <p>
                  Personal details are captured in one structured, hospital-ready
                  form.
                </p>
              </div>
            </article>

            <article className="hospital-auth-highlight-card">
              <div className="hospital-auth-highlight-icon">
                <Users size={20} strokeWidth={2.2} />
              </div>

              <div>
                <h3>Emergency-ready record</h3>
                <p>
                  Contact details, blood group, and address stay available for
                  care teams.
                </p>
              </div>
            </article>
          </div>
        </section>

        <section className="hospital-auth-card hospital-register-card">
          <div className="hospital-auth-card-header">
            <span className="hospital-auth-badge">
              <ShieldCheck size={16} strokeWidth={2.2} />
              {isGoogleRegistration ? "Google Patient Setup" : "Manual Patient Sign Up"}
            </span>

            <h2>{isGoogleRegistration ? "Finish patient registration" : "Create patient account"}</h2>
            <p>
              Fill in the full patient details from full name to address before
              continuing to the patient dashboard.
            </p>
          </div>

          <form className="hospital-register-form" onSubmit={completeRegistration}>
            <div className="hospital-register-grid">
              <div className="hospital-auth-field">
                <label htmlFor="fullName">Full Name</label>
                <div className="hospital-auth-input">
                  <UserRound size={18} strokeWidth={2.1} />
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter full patient name"
                  />
                </div>
                {errors.fullName && (
                  <p className="hospital-auth-field-error">{errors.fullName}</p>
                )}
              </div>

              <div className="hospital-auth-field">
                <label htmlFor="email">Email</label>
                <div className="hospital-auth-input">
                  <Mail size={18} strokeWidth={2.1} />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    readOnly={isGoogleRegistration}
                  />
                </div>
                {errors.email && (
                  <p className="hospital-auth-field-error">{errors.email}</p>
                )}
              </div>

              {!isGoogleRegistration && (
                <div className="hospital-auth-field">
                  <label htmlFor="password">Password</label>
                  <div className="hospital-auth-input">
                    <LockKeyhole size={18} strokeWidth={2.1} />
                    <input
                      id="password"
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Create a secure password"
                      autoComplete="new-password"
                    />
                  </div>
                  {errors.password && (
                    <p className="hospital-auth-field-error">{errors.password}</p>
                  )}
                </div>
              )}

              <div className="hospital-auth-field">
                <label htmlFor="phone">Phone</label>
                <div className="hospital-auth-input">
                  <Phone size={18} strokeWidth={2.1} />
                  <input
                    id="phone"
                    name="phone"
                    type="text"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="0771234567"
                  />
                </div>
                {errors.phone && (
                  <p className="hospital-auth-field-error">{errors.phone}</p>
                )}
              </div>

              <div className="hospital-auth-field">
                <label htmlFor="gender">Gender</label>
                <div className="hospital-auth-input hospital-auth-input-select">
                  <Users size={18} strokeWidth={2.1} />
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    <option value="">Select gender</option>
                    {genderOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.gender && (
                  <p className="hospital-auth-field-error">{errors.gender}</p>
                )}
              </div>

              <div className="hospital-auth-field">
                <label htmlFor="dateOfBirth">Date of Birth</label>
                <div className="hospital-auth-input">
                  <CalendarDays size={18} strokeWidth={2.1} />
                  <input
                    id="dateOfBirth"
                    name="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    max={new Date().toISOString().split("T")[0]}
                  />
                </div>
                {errors.dateOfBirth && (
                  <p className="hospital-auth-field-error">{errors.dateOfBirth}</p>
                )}
              </div>

              <div className="hospital-auth-field">
                <label htmlFor="bloodGroup">Blood Group (Optional)</label>
                <div className="hospital-auth-input hospital-auth-input-select">
                  <HeartPulse size={18} strokeWidth={2.1} />
                  <select
                    id="bloodGroup"
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                  >
                    <option value="">Select blood group if known</option>
                    {bloodGroupOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.bloodGroup && (
                  <p className="hospital-auth-field-error">{errors.bloodGroup}</p>
                )}
              </div>

              <div className="hospital-auth-field">
                <label htmlFor="emergencyContact">Emergency Contact</label>
                <div className="hospital-auth-input">
                  <Phone size={18} strokeWidth={2.1} />
                  <input
                    id="emergencyContact"
                    name="emergencyContact"
                    type="text"
                    value={formData.emergencyContact}
                    onChange={handleChange}
                    placeholder="Enter emergency contact number"
                  />
                </div>
                {errors.emergencyContact && (
                  <p className="hospital-auth-field-error">
                    {errors.emergencyContact}
                  </p>
                )}
              </div>

              <div className="hospital-auth-field hospital-auth-field-full">
                <label htmlFor="address">Address</label>
                <div className="hospital-auth-input hospital-auth-textarea-wrap">
                  <MapPin size={18} strokeWidth={2.1} />
                  <textarea
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter full residential address"
                    rows="4"
                  />
                </div>
                {errors.address && (
                  <p className="hospital-auth-field-error">{errors.address}</p>
                )}
              </div>
            </div>

            {formMessage && (
              <div className="hospital-auth-status error">{formMessage}</div>
            )}

            {successMessage && (
              <div className="hospital-auth-status success">{successMessage}</div>
            )}

            <div className="hospital-register-actions">
              <button
                type="submit"
                className="hospital-auth-primary-button"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Saving patient profile..." : "Complete registration"}
              </button>

              <p className="hospital-auth-helper-text">
                Already have access? <Link to="/login">Back to login</Link>
              </p>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

export default PatientRegister;
