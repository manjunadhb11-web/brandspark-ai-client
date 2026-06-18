import { Navigate, useLocation } from 'react-router-dom';

export default function AdminRoute({ children }) {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user?.role !== 'ADMIN') {
    // If logged in but not an admin, send them to dashboard
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
