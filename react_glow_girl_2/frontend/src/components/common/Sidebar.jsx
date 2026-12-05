import { NavLink } from 'react-router-dom';
import logoGlowGirl from '../../assets/175300.jpg';
import { useAuth } from '../../context/AuthContext.jsx';
import { getAccountRole } from '../../hooks/accountRole.js';

const enlacesPorRol = {
  manager: [
    { to: '/dashboard', label: 'Dashboard', icon: 'bi-grid-1x2-fill', end: true },
    { to: '/dashboard/peluquerias', label: 'Peluquerías', icon: 'bi-building' },
    { to: '/dashboard/salones', label: 'Salones', icon: 'bi-shop' },
    { to: '/dashboard/clientes', label: 'Clientes', icon: 'bi-people' },
    { to: '/dashboard/categorias', label: 'Categorías', icon: 'bi-tags' },
    { to: '/dashboard/fotos_sede', label: 'Fotos de sedes', icon: 'bi-images' },
    { to: '/dashboard/servicios', label: 'Servicios', icon: 'bi-stars' },
    { to: '/dashboard/fotos_servicios', label: 'Fotos de servicios', icon: 'bi-image' },
    { to: '/dashboard/trabajadores', label: 'Trabajadores', icon: 'bi-person-workspace' },
    { to: '/dashboard/trabajador_servicios', label: 'Servicios por especialista', icon: 'bi-person-check' },
    { to: '/dashboard/horarios', label: 'Horarios', icon: 'bi-clock' },
    { to: '/dashboard/reservas', label: 'Reservas', icon: 'bi-calendar-check' },
    { to: '/dashboard/reserva_servicios', label: 'Detalle de reservas', icon: 'bi-list-check' },
  ],
  specialist: [
    { to: '/dashboard', label: 'Mi resumen', icon: 'bi-grid-1x2-fill', end: true },
    { to: '/dashboard/especialista/agenda', label: 'Mi agenda', icon: 'bi-calendar-week' },
    { to: '/dashboard/especialista/disponibilidad', label: 'Disponibilidad', icon: 'bi-clock' },
  ],
  client: [
    { to: '/dashboard', label: 'Mi resumen', icon: 'bi-grid-1x2-fill', end: true },
    { to: '/dashboard/cliente/reserva-nueva', label: 'Nueva reserva', icon: 'bi-calendar-plus' },
    { to: '/dashboard/cliente/proximas-citas', label: 'Próximas citas', icon: 'bi-calendar-heart' },
    { to: '/dashboard/cliente/historial', label: 'Historial', icon: 'bi-clock-history' },
    { to: '/dashboard/cliente/perfil', label: 'Mi perfil', icon: 'bi-person' },
  ],
};

function Sidebar({ open, onNavigate }) {
  const { usuario } = useAuth();
  const rol = getAccountRole(usuario);
  const enlaces = enlacesPorRol[rol] || [];
  const encabezado = rol === 'manager'
    ? 'ADMINISTRACIÓN GENERAL'
    : rol === 'specialist'
      ? 'ESPACIO DE ESPECIALISTA'
      : 'MI ESPACIO';

  return (
    <aside className={`gg-sidebar${open ? ' is-open' : ''}`}>
      <NavLink
        to="/dashboard"
        className="gg-sidebar-brand"
        aria-label="Glow Girl, ir al dashboard"
        onClick={onNavigate}
      >
        <img src={logoGlowGirl} alt="Glow Girl" />
      </NavLink>

      <div className="gg-sidebar-caption">{encabezado}</div>
      <nav className="gg-sidebar-nav" aria-label="Navegación del dashboard">
        {enlaces.map(({ to, label, icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) => `gg-sidebar-link${isActive ? ' active' : ''}`}
          >
            <i className={`bi ${icon}`} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="gg-sidebar-footnote">
        <span className="gg-sidebar-sparkle" aria-hidden="true">✦</span>
        <span>Tu espacio de belleza</span>
      </div>
    </aside>
  );
}

export default Sidebar;
