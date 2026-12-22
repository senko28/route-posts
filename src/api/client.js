import axios from 'axios';

// Verified against https://route-posts.routemisr.com (Postman collection + live responses):
// every route is mounted at the root, protected routes expect `Authorization: Bearer <token>`,
// and every response follows { success, message, data, meta } / { success: false, message, errors }.
export const API_BASE_URL = 'https://route-posts.routemisr.com';

export const TOKEN_KEY = 'route_posts_token';
export const USER_KEY = 'route_posts_user';
export const AUTH_EXPIRED_EVENT = 'auth:expired';

const api = axios.create({ baseURL: API_BASE_URL, timeout: 30000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message ?? '';
    // Only treat 401s about the token itself as a session expiry. The API also answers 401
    // for a wrong current password on change-password, which must not log the user out.
    if (status === 401 && /token|jwt/i.test(message) && localStorage.getItem(TOKEN_KEY)) {
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  if (error?.message === 'Network Error') return 'Network error. Check your connection.';
  return error?.message || fallback;
}

/**
 * The API joins Joi validation errors into one string:
 *   "\"name\" length must be...,\"email\" must be a valid email"
 * Split it into readable, human-friendly messages.
 */
export function parseValidationErrors(message = '') {
  return message
    .split(/,(?=")/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const field = part.match(/^"([^"]+)"/)?.[1];
      if (/fails to match the required pattern/.test(part)) {
        return `${humanize(field)} must be at least 8 characters and include uppercase, lowercase, a number and a special character (#?!@$%^&*-).`;
      }
      if (/must be \[ref:password\]/.test(part)) return 'Passwords do not match.';
      return part.replace(/^"([^"]+)"/, (_, f) => humanize(f));
    });
}

function humanize(field = 'Field') {
  const map = { rePassword: 'Confirm password', dateOfBirth: 'Date of birth', newPassword: 'New password' };
  if (map[field]) return map[field];
  return field.charAt(0).toUpperCase() + field.slice(1);
}

export default api;
