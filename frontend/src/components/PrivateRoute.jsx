import { Navigate, useLocation } from 'react-router-dom';
import { UserRole } from './UserRole.jsx';

// The backend checks roles too. This only decides which page to show.
function PrivateRoute({ children, allowedRoles }) {
  const location = useLocation();
  const role = UserRole();
  if (!role) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return allowedRoles.includes(role) ? children : <Navigate to="/" replace />;
}

export default PrivateRoute;
