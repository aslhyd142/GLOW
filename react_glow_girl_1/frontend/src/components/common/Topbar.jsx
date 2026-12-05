import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { getAccountRole } from '../../hooks/accountRole.js';

const ETIQUETAS_ROL = {
  manager: 'Salon Manager',
  specialist: 'Especialista en Belleza',
  client: 'Cliente',
};

function Topbar({ onMenuClick, menuOpen }) {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const nombre = usuario?.nombre || usuario?.email || 'Administradora';
  const inicial = nombre.trim().charAt(0).toUpperCase() || 'G';
  const rolNormalizado = getAccountRole(usuario);
  const etiquetaRol = ETIQUETAS_ROL[rolNormalizado] || 'Cliente';

  function cerrarSesion() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="gg-topbar">
      <button
        type="button"
        className="gg-menu-toggle"
        onClick={onMenuClick}
        aria-label={menuOpen ? 'Cerrar navegación' : 'Abrir navegación'}
      >
        <i className="bi bi-list" aria-hidden="true" />
      </button>
      <div className="gg-topbar-context">
        <span className="gg-topbar-context-label">Glow Girl</span>
        <span className="gg-topbar-context-divider" aria-hidden="true">/</span>
        <span>Panel de administración</span>
      </div>
      <div className="gg-topbar-account">
        <div className="gg-user-avatar" aria-hidden="true">{inicial}</div>
        <div className="gg-user-details">
          <span className="gg-user-name">{nombre}</span>
          <span className="gg-user-role">{etiquetaRol}</span>
        </div>
        <button type="button" className="gg-logout-button" onClick={cerrarSesion}>
          <i className="bi bi-box-arrow-right" aria-hidden="true" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </header>
  );
}

export default Topbar;
