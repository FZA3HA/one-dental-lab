import { Navigate, useLocation } from 'react-router-dom';
import { useAdmin } from './AdminContext';

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAdmin();
  const location = useLocation();
  if (loading) return <p className="p-6 text-slate">جارٍ التحميل…</p>;
  if (!user) return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  return <>{children}</>;
}
