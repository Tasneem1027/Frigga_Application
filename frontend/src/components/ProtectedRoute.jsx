import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function ProtectedRoute({ role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    const redirect = user.role === 'ADMIN'
      ? '/admin/dashboard'
      : user.role === 'WORKER'
        ? '/worker/dashboard'
        : '/citizen/dashboard';
    return <Navigate to={redirect} replace />;
  }
  return <Outlet />;
}
