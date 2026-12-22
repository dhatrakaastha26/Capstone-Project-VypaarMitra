/**
 * API service for sending and verifying Email/SMS OTPs via the backend.
 * Configure VITE_API_BASE_URL (e.g., http://localhost:5000) in .env when backend is running.
 */

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function postJson(path, payload) {
  const url = `${API_BASE}${path}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('OTP service endpoint is unavailable.');
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.message || 'OTP request failed.');
  }
  return data;
}

/**
 * Requests the backend to send an OTP to the user's verified email or phone number.
 */
export async function requestPasswordOtp({ channel, destination }) {
  return postJson('/api/auth/send-otp', { channel, destination });
}

/**
 * Verifies the OTP on the backend and updates the user's password.
 */
export async function verifyOtpAndResetPassword({ channel, destination, otp, newPassword }) {
  return postJson('/api/auth/verify-otp-password', {
    channel,
    destination,
    otp,
    newPassword,
  });
}
