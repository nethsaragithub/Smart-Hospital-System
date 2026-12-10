import axios from "axios";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(
  /\/+$/,
  ""
);

export const AUTH_ENDPOINTS = {
  login: import.meta.env.VITE_STAFF_LOGIN_ENDPOINT || "/Auth/login",
  patientGoogleLogin:
    import.meta.env.VITE_GOOGLE_LOGIN_ENDPOINT ||
    import.meta.env.VITE_GOOGLE_PATIENT_LOGIN_ENDPOINT ||
    "/Auth/google-login",
  patientGoogleLoginFallback: "/Auth/google-patient-login",
  patientRegister:
    import.meta.env.VITE_REGISTER_PATIENT_ENDPOINT || "/Auth/register-patient",
  patientRegisterFallback: "/Auth/register",
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

function uniqueEndpoints(endpoints) {
  return [...new Set(endpoints.filter(Boolean))];
}

async function postToFirstAvailable(endpoints, payload, config = {}) {
  let lastError;

  for (const endpoint of uniqueEndpoints(endpoints)) {
    try {
      return await api.post(endpoint, payload, config);
    } catch (error) {
      lastError = error;

      if (error.response?.status !== 404) {
        throw error;
      }
    }
  }

  throw lastError;
}

export async function loginUserWithPassword(payload) {
  return api.post(AUTH_ENDPOINTS.login, payload);
}

export async function loginStaffAccount(payload) {
  return loginUserWithPassword(payload);
}

export async function loginPatientWithGoogle(payload) {
  return postToFirstAvailable(
    [
      AUTH_ENDPOINTS.patientGoogleLogin,
      AUTH_ENDPOINTS.patientGoogleLoginFallback,
    ],
    payload
  );
}

export async function registerPatientAccount(payload, options = {}) {
  const config = options.token
    ? {
        headers: {
          Authorization: `Bearer ${options.token}`,
        },
      }
    : {};

  return postToFirstAvailable(
    [
      AUTH_ENDPOINTS.patientRegister,
      AUTH_ENDPOINTS.patientRegisterFallback,
    ],
    {
      ...payload,
      role: "Patient",
    },
    config
  );
}

export async function getCurrentUserProfile() {
  return api.get("/Account/profile");
}

export async function updateCurrentUserProfile(payload) {
  return api.put("/Account/profile", payload);
}

export async function changeCurrentUserPassword(payload) {
  return api.post("/Account/change-password", payload);
}

export default api;
