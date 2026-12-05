import { Navigate, Route, Routes } from 'react-router-dom';
import AdminResourcePage from './Pages/AdminResourcePage.jsx';
import DashboardAdmin from './Pages/DashboardAdmin.jsx';
import DashboardClient from './Pages/DashboardClient.jsx';
import DashboardSpecialist from './Pages/DashboardSpecialist.jsx';
import DashboardRoleModule from './Pages/DashboardRoleModule.jsx';
import HomePage from './Pages/HomePage.jsx';
import LoginPage from './Pages/LoginPage.jsx';
import RegisterPage from './Pages/RegisterPage.jsx';
import DashboardLayout from './layoust/DashboardLayout.jsx';
import ProtectedRoutes from './routes/ProtectedRoutes.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { getAccountRole } from './hooks/accountRole.js';

function RoleDashboardHome() {
  const { usuario } = useAuth();
  const rol = getAccountRole(usuario);

  if (rol === 'manager') return <DashboardAdmin />;
  if (rol === 'specialist') return <DashboardSpecialist />;
  return <DashboardClient />;
}

function ManagerResourcePage() {
  const { usuario } = useAuth();
  if (getAccountRole(usuario) !== 'manager') {
    return <Navigate to="/dashboard" replace />;
  }
  return <AdminResourcePage />;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<HomePage><LoginPage /></HomePage>} />
      <Route path="/register" element={<HomePage><RegisterPage /></HomePage>} />
      <Route element={<ProtectedRoutes />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<RoleDashboardHome />} />
          <Route path="cliente/:section" element={<DashboardRoleModule role="client" />} />
          <Route path="especialista/:section" element={<DashboardRoleModule role="specialist" />} />
          <Route path=":resource" element={<ManagerResourcePage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
