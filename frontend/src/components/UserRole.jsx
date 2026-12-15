import { jwtDecode } from 'jwt-decode';
import { getToken } from '../services/api.js';

// Returns the role stored in the token, or null when it is missing or expired.
export function UserRole() {
  const token = getToken();
  if (!token) return null;
  try {
    const decoded = jwtDecode(token);
    return decoded.exp * 1000 > Date.now() ? decoded.accountType : null;
  } catch {
    return null;
  }
}
