import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedAdminRoute() {
  const { isConfigured, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F7F5] flex items-center justify-center p-6">
        <p className="text-sm text-[#525E56]">Vérification de votre session...</p>
      </div>
    );
  }

  if (!isConfigured || !isAdmin) {
    return <Navigate to="/admin/connexion" replace />;
  }

  return <Outlet />;
}
