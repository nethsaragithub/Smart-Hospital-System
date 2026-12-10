# Smart Hospital Frontend

This frontend now supports a split sign-in experience:

- Patients sign in with Google.
- Admin, doctor, and pharmacy users sign in with email and password.

## Environment

Create a `.env` file from `.env.example` and configure:

- `VITE_API_BASE_URL`: frontend API base URL.
- `VITE_API_PROXY_TARGET`: Vite dev proxy target for local backend development.
- `VITE_GOOGLE_CLIENT_ID`: Google Identity Services web client ID.
- `VITE_GOOGLE_PATIENT_LOGIN_ENDPOINT`: backend endpoint that exchanges the Google ID token for an application session.

## Backend Contract

The frontend expects these auth endpoints:

- `POST /Auth/login`
  - For admin, doctor, and pharmacy password sign-in.
- `POST /Auth/google-patient-login`
  - Request body: `{ "credential": "<google-id-token>" }`
  - Expected response: `{ token, role, fullName, userId, email }`
  - `role` should resolve to `Patient` for this flow.

## Important Note

The app should not directly collect or store real Gmail passwords for Google accounts. Patient Google sign-in uses Google Identity Services and sends the returned Google ID token to your backend, where it must be verified before your backend creates its own application JWT/session.
