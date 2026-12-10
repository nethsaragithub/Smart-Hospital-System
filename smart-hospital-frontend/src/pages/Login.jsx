import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  HeartPulse,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle";
import "../styles/auth.css";
import loginHeroPoster from "../assets/login-hero-poster.png";
import {
  loginPatientWithGoogle,
  loginUserWithPassword,
} from "../services/api";
import {
  getDashboardRoute,
  navigateToRoleHome,
  persistSession,
} from "../utils/auth";

const GOOGLE_SCRIPT_ID = "google-identity-services";
const GOOGLE_SCRIPT_SRC = "https://accounts.google.com/gsi/client";
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const PENDING_PATIENT_REGISTRATION_KEY = "pendingPatientRegistration";

function decodeJwtPayload(token) {
  if (!token) {
    return null;
  }

  try {
    const payload = token.split(".")[1];

    if (!payload) {
      return null;
    }

    const normalizedPayload = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decodedPayload = window.atob(normalizedPayload);
    const utf8Payload = decodeURIComponent(
      Array.from(decodedPayload)
        .map((character) => {
          const codePoint = character.charCodeAt(0).toString(16).padStart(2, "0");
          return `%${codePoint}`;
        })
        .join("")
    );

    return JSON.parse(utf8Payload);
  } catch (error) {
    console.error("Failed to decode Google credential payload.", error);
    return null;
  }
}

function normalizeAuthPayload(responseData, googleProfile) {
  return {
    ...responseData,
    role: responseData.role || "Patient",
    fullName: responseData.fullName || googleProfile?.name || "Patient",
    userId: responseData.userId || "",
    email: responseData.email || googleProfile?.email || "",
  };
}

function Login() {
  const navigate = useNavigate();
  const googleButtonRef = useRef(null);
  const googleClientInitializedRef = useRef(false);

  const [activeMode, setActiveMode] = useState("patient");
  const [staffForm, setStaffForm] = useState({
    email: "",
    password: "",
  });
  const [staffMessage, setStaffMessage] = useState("");
  const [patientMessage, setPatientMessage] = useState("");
  const [googleLoaded, setGoogleLoaded] = useState(false);
  const [isStaffLoading, setIsStaffLoading] = useState(false);
  const [isPatientLoading, setIsPatientLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (token && role) {
      navigate(getDashboardRoute(role), { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      return undefined;
    }

    if (window.google?.accounts?.id) {
      setGoogleLoaded(true);
      return undefined;
    }

    const existingScript = document.getElementById(GOOGLE_SCRIPT_ID);
    const script = existingScript || document.createElement("script");

    const handleLoad = () => setGoogleLoaded(true);
    const handleError = () => {
      setPatientMessage(
        "Google sign-in could not be loaded. Please refresh the page and try again."
      );
    };

    script.id = GOOGLE_SCRIPT_ID;
    script.src = GOOGLE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;

    script.addEventListener("load", handleLoad);
    script.addEventListener("error", handleError);

    if (!existingScript) {
      document.head.appendChild(script);
    }

    return () => {
      script.removeEventListener("load", handleLoad);
      script.removeEventListener("error", handleError);
    };
  }, []);

  useEffect(() => {
    if (
      activeMode !== "patient" ||
      !GOOGLE_CLIENT_ID ||
      !googleLoaded ||
      !googleButtonRef.current ||
      !window.google?.accounts?.id
    ) {
      return;
    }

    if (!googleClientInitializedRef.current) {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (googleResponse) => {
          setPatientMessage("");
          setIsPatientLoading(true);

          if (!googleResponse?.credential) {
            setPatientMessage("Google sign-in did not return a usable credential.");
            setIsPatientLoading(false);
            return;
          }

          const googleProfile = decodeJwtPayload(googleResponse.credential);

          try {
            const response = await loginPatientWithGoogle({
              credential: googleResponse.credential,
            });
            const authPayload = normalizeAuthPayload(
              response.data,
              googleProfile
            );

            if (authPayload.role !== "Patient") {
              setPatientMessage(
                "This Google sign-in flow is only available for patient accounts."
              );
              return;
            }

            if (response.data.isNewAccount) {
              sessionStorage.setItem(
                PENDING_PATIENT_REGISTRATION_KEY,
                JSON.stringify({
                  mode: "google",
                  credential: googleResponse.credential,
                  authPayload,
                })
              );

              navigate("/patient-register", {
                state: {
                  mode: "google",
                  fullName: authPayload.fullName,
                  email: authPayload.email,
                },
              });
              return;
            }

            if (!authPayload.token) {
              setPatientMessage(
                "The backend did not return a valid session token for the patient account."
              );
              return;
            }

            persistSession(authPayload);
            navigateToRoleHome(navigate, authPayload.role);
          } catch (error) {
            if (error.response) {
              setPatientMessage(
                error.response.data.message ||
                  "Patient Google sign-in could not be completed."
              );
            } else {
              setPatientMessage("Cannot connect to backend API.");
            }
          } finally {
            setIsPatientLoading(false);
          }
        },
        ux_mode: "popup",
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      googleClientInitializedRef.current = true;
    }

    googleButtonRef.current.innerHTML = "";

    const buttonWidth = Math.min(
      340,
      Math.max(220, Math.floor(googleButtonRef.current.offsetWidth || 340))
    );

    window.google.accounts.id.renderButton(googleButtonRef.current, {
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "pill",
      width: buttonWidth,
      logo_alignment: "left",
    });
  }, [activeMode, googleLoaded, navigate]);

  const handleStaffInputChange = (event) => {
    const { name, value } = event.target;

    setStaffForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleStaffSubmit = async (event) => {
    event.preventDefault();
    setStaffMessage("");

    if (!staffForm.email.trim() || !staffForm.password.trim()) {
      setStaffMessage("Please enter both email and password.");
      return;
    }

    setIsStaffLoading(true);

    try {
      const response = await loginUserWithPassword({
        email: staffForm.email.trim(),
        password: staffForm.password,
      });

      persistSession(response.data);
      navigateToRoleHome(navigate, response.data.role);
    } catch (error) {
      if (error.response) {
        setStaffMessage(
          error.response.data.message || "Invalid email or password."
        );
      } else {
        setStaffMessage("Cannot connect to backend API.");
      }
    } finally {
      setIsStaffLoading(false);
    }
  };

  return (
    <div className="hospital-auth-page hospital-auth-page-login login-animated-page">
      <div className="auth-theme-toggle">
        <ThemeToggle />
      </div>

      <div className="hospital-auth-animated-bg animated-bg" aria-hidden="true">
        <span className="hospital-auth-blob hospital-auth-blob-one blob blob-one" />
        <span className="hospital-auth-blob hospital-auth-blob-two blob blob-two" />
        <span className="hospital-auth-blob hospital-auth-blob-three blob blob-three" />
        <span className="hospital-auth-grid" />
        <span className="hospital-auth-radial-glow hospital-auth-radial-glow-one" />
        <span className="hospital-auth-radial-glow hospital-auth-radial-glow-two" />
      </div>

      <div className="hospital-auth-ambient hospital-auth-ambient-left" />
      <div className="hospital-auth-ambient hospital-auth-ambient-right" />

      <main className="hospital-auth-shell login-content">
        <section className="hospital-auth-showcase">
          <div className="hospital-auth-showcase-media">
            <img
              src={loginHeroPoster}
              alt="QR based smart hospital management system presentation"
              className="hospital-auth-showcase-image"
            />
          </div>
        </section>

        <section className="hospital-auth-card">
          <div className="hospital-auth-card-header">
            <span className="hospital-auth-badge">
              <ShieldCheck size={16} strokeWidth={2.2} />
              Protected Multi-Role Login
            </span>

            <h2>Sign in to continue</h2>
            <p>
              Choose the right access path for your role in the hospital system.
            </p>
          </div>

          <div className="hospital-auth-tabs" role="tablist" aria-label="Access type">
            <button
              type="button"
              className={`hospital-auth-tab ${
                activeMode === "patient" ? "active" : ""
              }`}
              onClick={() => setActiveMode("patient")}
            >
              Patient Access
            </button>

            <button
              type="button"
              className={`hospital-auth-tab ${
                activeMode === "staff" ? "active" : ""
              }`}
              onClick={() => setActiveMode("staff")}
            >
              Password Access
            </button>
          </div>

          {activeMode === "patient" ? (
            <div className="hospital-auth-panel">
              <div className="hospital-auth-panel-top">
                <div className="hospital-auth-panel-icon patient">
                  <HeartPulse size={18} strokeWidth={2.2} />
                </div>

                <div>
                  <h3>Patient Access</h3>
                  <p>
                    Continue with Google to sign in, or finish a full patient
                    registration if you are new.
                  </p>
                </div>
              </div>

              <div className="hospital-google-box">
                {GOOGLE_CLIENT_ID ? (
                  <>
                    <div ref={googleButtonRef} className="hospital-google-button-slot" />
                    {!googleLoaded && (
                      <p className="hospital-auth-inline-note">
                        Loading Google sign-in...
                      </p>
                    )}
                  </>
                ) : (
                  <div className="hospital-auth-status warning">
                    Google sign-in is not configured yet for this environment.
                  </div>
                )}

                <p className="hospital-auth-inline-note">
                  If this is your first time, we will guide you to a full patient
                  registration form after Google sign-in.
                </p>
              </div>

              <div className="hospital-auth-footer-row">
                <span>New patient?</span>
                <Link
                  to="/patient-register"
                  state={{ mode: "manual" }}
                  className="hospital-auth-link"
                >
                  Sign up
                </Link>
              </div>

              {isPatientLoading && (
                <div className="hospital-auth-status info">
                  Checking your patient account...
                </div>
              )}

              {patientMessage && (
                <div className="hospital-auth-status error">{patientMessage}</div>
              )}
            </div>
          ) : (
            <form className="hospital-auth-panel" onSubmit={handleStaffSubmit}>
              <div className="hospital-auth-panel-top">
                <div className="hospital-auth-panel-icon staff">
                  <ShieldCheck size={18} strokeWidth={2.2} />
                </div>

                <div>
                  <h3>Password Access</h3>
                  <p>
                    Registered patients and hospital staff can continue with
                    their email and password.
                  </p>
                </div>
              </div>

              <div className="hospital-auth-field">
                <label htmlFor="staff-email">Email</label>
                <div className="hospital-auth-input">
                  <Mail size={18} strokeWidth={2.1} />
                  <input
                    id="staff-email"
                    name="email"
                    type="email"
                    value={staffForm.email}
                    onChange={handleStaffInputChange}
                    placeholder="Enter your email"
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="hospital-auth-field">
                <label htmlFor="staff-password">Password</label>
                <div className="hospital-auth-input">
                  <LockKeyhole size={18} strokeWidth={2.1} />
                  <input
                    id="staff-password"
                    name="password"
                    type="password"
                    value={staffForm.password}
                    onChange={handleStaffInputChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                  />
                </div>
              </div>

              {staffMessage && (
                <div className="hospital-auth-status error">{staffMessage}</div>
              )}

              <button
                type="submit"
                className="hospital-auth-primary-button"
                disabled={isStaffLoading}
              >
                {isStaffLoading ? "Signing in..." : "Login"}
                {!isStaffLoading && <ArrowRight size={18} strokeWidth={2.2} />}
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}

export default Login;
