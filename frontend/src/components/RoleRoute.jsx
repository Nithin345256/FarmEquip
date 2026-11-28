import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const dashboardFor = (role) => {
  if (role === 'farmer') return '/farmer/dashboard';
  if (role === 'owner') return '/owner/dashboard';
  if (role === 'admin') return '/admin/dashboard';
  return '/';
};

const RoleRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (role !== requiredRole) {
    return <Navigate to={dashboardFor(role)} replace />;
  }

  return children;
};

export default RoleRoute;
