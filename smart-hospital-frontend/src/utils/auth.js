const SESSION_KEYS = ["token", "role", "fullName", "userId", "email"];

export function persistSession(authPayload) {
  clearSession();

  SESSION_KEYS.forEach((key) => {
    const value = authPayload?.[key];

    if (value !== undefined && value !== null) {
      localStorage.setItem(key, String(value));
    }
  });
}

export function clearSession() {
  SESSION_KEYS.forEach((key) => localStorage.removeItem(key));
}

export function updateSessionProfile(profile) {
  if (profile?.fullName !== undefined && profile?.fullName !== null) {
    localStorage.setItem("fullName", String(profile.fullName));
  }

  if (profile?.email !== undefined && profile?.email !== null) {
    localStorage.setItem("email", String(profile.email));
  }
}

export function getDashboardRoute(role) {
  switch (role) {
    case "Admin":
      return "/admin-dashboard";
    case "Doctor":
      return "/doctor-dashboard";
    case "Patient":
      return "/patient-dashboard";
    case "Pharmacy":
      return "/pharmacy-dashboard";
    default:
      return "/unauthorized";
  }
}

export function navigateToRoleHome(navigate, role) {
  navigate(getDashboardRoute(role), { replace: true });
}
