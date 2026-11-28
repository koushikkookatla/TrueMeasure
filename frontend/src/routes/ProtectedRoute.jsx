import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, token, loading, normalizeRole } = useAuth();

  if (loading) {
    return <LoadingSpinner label="Restoring session..." />;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  const userRole = normalizeRole(user.role);
  if (allowedRoles && !allowedRoles.map(normalizeRole).includes(userRole)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
