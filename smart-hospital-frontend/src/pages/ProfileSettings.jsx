import { createElement, useEffect, useMemo, useState } from "react";
import {
  Building2,
  HeartPulse,
  LockKeyhole,
  Mail,
  Save,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import DoctorLayout from "../components/DoctorLayout";
import PatientLayout from "../components/PatientLayout";
import PharmacyLayout from "../components/PharmacyLayout";
import {
  changeCurrentUserPassword,
  getCurrentUserProfile,
  updateCurrentUserProfile,
} from "../services/api";
import { updateSessionProfile } from "../utils/auth";

const genderOptions = ["Male", "Female", "Other"];
const bloodGroupOptions = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function getRoleIcon(role) {
  switch (role) {
    case "Doctor":
      return Stethoscope;
    case "Pharmacy":
      return Building2;
    case "Patient":
      return HeartPulse;
    default:
      return ShieldCheck;
  }
}

function getRoleSubtitle(role, fullName) {
  switch (role) {
    case "Doctor":
      return `Manage your clinical account details, contact information, and password, ${fullName || "Doctor"}.`;
    case "Pharmacy":
      return `Update your pharmacy account details and security settings, ${fullName || "Team member"}.`;
    case "Patient":
      return `Keep your patient profile, emergency details, and password up to date, ${fullName || "Patient"}.`;
    default:
      return `Review your account details and security settings, ${fullName || "Admin"}.`;
  }
}

function ProfileSettings() {
  const role = localStorage.getItem("role") || "";

  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [profile, setProfile] = useState(null);
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    gender: "",
    dateOfBirth: "",
    bloodGroup: "",
    address: "",
    emergencyContact: "",
    specialization: "",
    qualification: "",
    experienceYears: "",
    roomNumber: "",
    branchName: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const roleIcon = createElement(getRoleIcon(role), { size: 24 });
  const pageSubtitle = useMemo(
    () => getRoleSubtitle(role, profile?.fullName || localStorage.getItem("fullName")),
    [profile?.fullName, role]
  );

  useEffect(() => {
    const loadProfile = async () => {
      setIsLoading(true);
      setMessage("");

      try {
        const response = await getCurrentUserProfile();
        const profileData = response.data;

        setProfile(profileData);
        setProfileForm({
          fullName: profileData.fullName || "",
          email: profileData.email || "",
          phone: profileData.phone || "",
          gender: profileData.gender || "",
          dateOfBirth: profileData.dateOfBirth
            ? profileData.dateOfBirth.substring(0, 10)
            : "",
          bloodGroup: profileData.bloodGroup || "",
          address: profileData.address || "",
          emergencyContact: profileData.emergencyContact || "",
          specialization: profileData.specialization || "",
          qualification: profileData.qualification || "",
          experienceYears:
            profileData.experienceYears !== null &&
            profileData.experienceYears !== undefined
              ? String(profileData.experienceYears)
              : "",
          roomNumber: profileData.roomNumber || "",
          branchName: profileData.branchName || "",
        });
      } catch (error) {
        setMessage(
          error.response?.data?.message || "Unable to load your profile."
        );
      } finally {
        setIsLoading(false);
      }
    };

    void loadProfile();
  }, []);

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfileForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswordForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!profileForm.fullName.trim() || !profileForm.email.trim()) {
      setMessage("Full name and email are required.");
      return;
    }

    setIsSavingProfile(true);

    try {
      const response = await updateCurrentUserProfile({
        fullName: profileForm.fullName.trim(),
        email: profileForm.email.trim(),
        phone: profileForm.phone.trim() || null,
        gender: profileForm.gender || null,
        dateOfBirth: profileForm.dateOfBirth || null,
        bloodGroup: profileForm.bloodGroup || null,
        address: profileForm.address.trim() || null,
        emergencyContact: profileForm.emergencyContact.trim() || null,
        specialization: profileForm.specialization.trim() || null,
        qualification: profileForm.qualification.trim() || null,
        experienceYears: profileForm.experienceYears
          ? Number(profileForm.experienceYears)
          : null,
        roomNumber: profileForm.roomNumber.trim() || null,
        branchName: profileForm.branchName.trim() || null,
      });

      const updatedProfile = response.data.profile;

      setProfile(updatedProfile);
      updateSessionProfile(updatedProfile);
      setMessage(response.data.message || "Profile updated successfully.");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to update your profile."
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setPasswordMessage("");
    setPasswordError("");

    if (!passwordForm.newPassword.trim()) {
      setPasswordError("Please enter a new password.");
      return;
    }

    if (passwordForm.newPassword.trim().length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    setIsChangingPassword(true);

    try {
      const response = await changeCurrentUserPassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });

      setPasswordMessage(response.data.message || "Password updated successfully.");
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setPasswordError(
        error.response?.data?.message || "Unable to change password."
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  const content = (
    <>
      {message && <p className="message">{message}</p>}

      {isLoading ? (
        <div className="form-card">
          <p>Loading your profile...</p>
        </div>
      ) : (
        <div className="profile-settings-grid">
          <section className="profile-overview-grid">
            <article className="profile-overview-card">
              <div className="profile-overview-icon">
                {roleIcon}
              </div>
              <span>Account Role</span>
              <strong>{profile?.role || role}</strong>
            </article>

            <article className="profile-overview-card">
              <div className="profile-overview-icon">
                <Mail size={24} />
              </div>
              <span>Email Address</span>
              <strong>{profile?.email || "-"}</strong>
            </article>

            <article className="profile-overview-card">
              <div className="profile-overview-icon">
                <ShieldCheck size={24} />
              </div>
              <span>Account Status</span>
              <strong>{profile?.isActive ? "Active" : "Inactive"}</strong>
            </article>

            {role === "Doctor" && (
              <article className="profile-overview-card">
                <div className="profile-overview-icon">
                  <Stethoscope size={24} />
                </div>
                <span>Approval Status</span>
                <strong>{profile?.approvalStatus || "Pending"}</strong>
              </article>
            )}
          </section>

          <section className="form-card">
            <h2>Profile Details</h2>
            <p className="profile-section-note">
              Update the information used across your hospital account.
            </p>

            <form onSubmit={saveProfile} className="doctor-form">
              <div className="profile-form-grid">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    value={profileForm.fullName}
                    onChange={handleProfileChange}
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={profileForm.email}
                    onChange={handleProfileChange}
                    placeholder="Enter your email"
                  />
                </div>

                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="text"
                    name="phone"
                    value={profileForm.phone}
                    onChange={handleProfileChange}
                    placeholder="Enter your phone number"
                  />
                </div>

                {role === "Patient" && (
                  <>
                    <div className="form-group">
                      <label>Gender</label>
                      <select
                        name="gender"
                        value={profileForm.gender}
                        onChange={handleProfileChange}
                      >
                        <option value="">Select gender</option>
                        {genderOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Date of Birth</label>
                      <input
                        type="date"
                        name="dateOfBirth"
                        value={profileForm.dateOfBirth}
                        onChange={handleProfileChange}
                      />
                    </div>

                    <div className="form-group">
                      <label>Blood Group</label>
                      <select
                        name="bloodGroup"
                        value={profileForm.bloodGroup}
                        onChange={handleProfileChange}
                      >
                        <option value="">Select if known</option>
                        {bloodGroupOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Emergency Contact</label>
                      <input
                        type="text"
                        name="emergencyContact"
                        value={profileForm.emergencyContact}
                        onChange={handleProfileChange}
                        placeholder="Enter emergency contact"
                      />
                    </div>

                    <div className="form-group profile-form-group-full">
                      <label>Address</label>
                      <textarea
                        name="address"
                        value={profileForm.address}
                        onChange={handleProfileChange}
                        placeholder="Enter your address"
                        rows="4"
                      />
                    </div>
                  </>
                )}

                {role === "Doctor" && (
                  <>
                    <div className="form-group">
                      <label>Specialization</label>
                      <input
                        type="text"
                        name="specialization"
                        value={profileForm.specialization}
                        onChange={handleProfileChange}
                        placeholder="Enter specialization"
                      />
                    </div>

                    <div className="form-group">
                      <label>Qualification</label>
                      <input
                        type="text"
                        name="qualification"
                        value={profileForm.qualification}
                        onChange={handleProfileChange}
                        placeholder="Enter qualification"
                      />
                    </div>

                    <div className="form-group">
                      <label>Experience Years</label>
                      <input
                        type="number"
                        min="0"
                        name="experienceYears"
                        value={profileForm.experienceYears}
                        onChange={handleProfileChange}
                        placeholder="Years of experience"
                      />
                    </div>

                    <div className="form-group">
                      <label>Room Number</label>
                      <input
                        type="text"
                        name="roomNumber"
                        value={profileForm.roomNumber}
                        onChange={handleProfileChange}
                        placeholder="Enter room number"
                      />
                    </div>

                    <div className="form-group">
                      <label>Consultation Fee</label>
                      <input
                        type="text"
                        value={
                          profile?.consultationFee !== null &&
                          profile?.consultationFee !== undefined
                            ? profile.consultationFee
                            : "-"
                        }
                        readOnly
                      />
                    </div>
                  </>
                )}

                {role === "Pharmacy" && (
                  <>
                    <div className="form-group">
                      <label>Branch Name</label>
                      <input
                        type="text"
                        name="branchName"
                        value={profileForm.branchName}
                        onChange={handleProfileChange}
                        placeholder="Enter branch name"
                      />
                    </div>

                    <div className="form-group">
                      <label>Staff Number</label>
                      <input type="text" value={profile?.staffNumber || "-"} readOnly />
                    </div>
                  </>
                )}
              </div>

              <div className="form-buttons">
                <button type="submit" disabled={isSavingProfile}>
                  <Save size={18} />
                  {isSavingProfile ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </form>
          </section>

          <section className="form-card">
            <h2>Security Settings</h2>
            <p className="profile-section-note">
              Change your password to keep your account secure.
            </p>

            <form onSubmit={changePassword} className="doctor-form">
              <div className="profile-form-grid">
                <div className="form-group">
                  <label>Current Password</label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                    placeholder={
                      role === "Patient"
                        ? "Leave blank if you signed in with Google"
                        : "Enter current password"
                    }
                  />
                </div>

                <div className="form-group">
                  <label>New Password</label>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter new password"
                  />
                </div>

                <div className="form-group">
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Re-enter new password"
                  />
                </div>
              </div>

              {role === "Patient" && (
                <p className="profile-section-note">
                  Patients who usually sign in with Google can leave the current
                  password blank to create one for this account.
                </p>
              )}

              {passwordError && <p className="message">{passwordError}</p>}
              {passwordMessage && <p className="message success-message">{passwordMessage}</p>}

              <div className="form-buttons">
                <button type="submit" disabled={isChangingPassword}>
                  <LockKeyhole size={18} />
                  {isChangingPassword ? "Updating..." : "Change Password"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );

  if (role === "Admin") {
    return (
      <AdminLayout title="Profile Settings" subtitle={pageSubtitle}>
        {content}
      </AdminLayout>
    );
  }

  if (role === "Doctor") {
    return (
      <DoctorLayout title="Profile Settings" subtitle={pageSubtitle}>
        {content}
      </DoctorLayout>
    );
  }

  if (role === "Pharmacy") {
    return (
      <PharmacyLayout title="Profile Settings" subtitle={pageSubtitle}>
        {content}
      </PharmacyLayout>
    );
  }

  return (
    <PatientLayout title="Profile Settings" subtitle={pageSubtitle}>
      {content}
    </PatientLayout>
  );
}

export default ProfileSettings;
