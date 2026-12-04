import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getAccountRole } from '../hooks/accountRole.js';

function ProtectedRoutes() {
  const { usuario } = useAuth();

  if (!usuario || !getAccountRole(usuario)) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoutes;
