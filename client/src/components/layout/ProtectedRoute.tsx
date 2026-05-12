import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { Role } from '../../types';
import { useAuthStore } from '../../stores/authStore';

export const ProtectedRoute = ({ role }: { role?: Role }) => {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) return <Navigate to="/account" replace />;

  return <Outlet />;
};

