import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { useAuth } from '../context/AuthContext.jsx';

const tarjetas = [
  { campo: 'salones', titulo: 'Salones registrados', icono: 'bi-shop', tono: 'rose' },
  { campo: 'clientes', titulo: 'Clientes registrados', icono: 'bi-people', tono: 'violet' },
  { campo: 'servicios', titulo: 'Servicios disponibles', icono: 'bi-stars', tono: 'peach' },
  { campo: 'trabajadores', titulo: 'Trabajadores', icono: 'bi-person-workspace', tono: 'lilac' },
  { campo: 'reservas', titulo: 'Reservas registradas', icono: 'bi-calendar-check', tono: 'pink' },
];

function mostrarFecha(fecha) {
  if (!fecha) return 'Fecha pendiente';
  const parsed = new Date(fecha);
  if (Number.isNaN(parsed.getTime())) return String(fecha);
  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
}

function DashboardAdmin() {
  const { usuario } = useAuth();
  const [resumen, setResumen] = useState(null);
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let activa = true;
    Promise.all([api.get('/admin/overview'), api.get('/admin/reservas')])
      .then(([resumenResponse, reservasResponse]) => {
        if (!activa) return;
        setResumen(resumenResponse.data);
        setReservas(Array.isArray(reservasResponse.data) ? reservasResponse.data.slice(0, 5) : []);
        setError('');
      })
      .catch((err) => {
        if (activa) {
          setError(
            err.response?.data?.mensaje ||
              'No se pudo cargar el panel. Verifica la conexión con el servidor.'
          );
        }
      })
      .finally(() => {
        if (activa) setCargando(false);
      });

    return () => { activa = false; };
  }, [recarga]);

  function cargarDashboard() {
    setCargando(true);
    setError('');
    setRecarga((anterior) => anterior + 1);
  }

  return (
    <section className="gg-dashboard-page">
      <div className="gg-page-heading">
        <div>
          <span className="gg-eyebrow">ADMINISTRACIÓN GENERAL</span>
          <h1>Panel de control</h1>
          <p>
            Hola, {usuario?.nombre || 'administradora'}. Aquí tienes el resumen de Glow Girl.
          </p>
        </div>
        <button
          type="button"
          className="gg-refresh-button"
          onClick={cargarDashboard}
          disabled={cargando}
        >
          <i className={`bi bi-arrow-clockwise${cargando ? ' gg-spin' : ''}`} aria-hidden="true" />
          <span>Actualizar</span>
        </button>
      </div>

      {error && <div className="alert alert-danger gg-alert" role="alert">{error}</div>}

      <div className="gg-metrics-grid">
        {tarjetas.map(({ campo, titulo, icono, tono }) => (
          <article className="gg-metric-card" key={campo}>
            <div className="gg-metric-top">
              <span className="gg-metric-title">{titulo}</span>
              <span className={`gg-metric-icon ${tono}`}>
                <i className={`bi ${icono}`} aria-hidden="true" />
              </span>
            </div>
            <strong className="gg-metric-value">
              {cargando ? (
                <span className="gg-loading-dash" aria-label="Cargando">—</span>
              ) : (
                resumen?.[campo] ?? '—'
              )}
            </strong>
            <span className="gg-metric-caption">En la plataforma</span>
          </article>
        ))}
      </div>

      <section className="gg-panel gg-recent-panel">
        <div className="gg-panel-heading">
          <div className="gg-panel-title">
            <span className="gg-panel-title-icon">
              <i className="bi bi-calendar2-heart" aria-hidden="true" />
            </span>
            <div>
              <h2>Reservas recientes</h2>
              <p>Actividad registrada en los salones de Glow Girl</p>
            </div>
          </div>
          <Link className="gg-secondary-button" to="/dashboard/reservas">
            Gestionar reservas
            <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        </div>

        {cargando ? (
          <div className="gg-empty-state">Cargando las reservas...</div>
        ) : reservas.length === 0 ? (
          <div className="gg-empty-state">
            <span className="gg-empty-icon"><i className="bi bi-calendar-heart" aria-hidden="true" /></span>
            <strong>Aún no hay reservas para mostrar</strong>
            <span>Cuando se registren citas, aparecerán aquí.</span>
          </div>
        ) : (
          <div className="gg-reservations-list">
            {reservas.map((reserva) => (
              <article className="gg-reservation-row" key={reserva.id}>
                <span className="gg-reservation-avatar" aria-hidden="true">
                  {(reserva.cliente || 'C').trim().charAt(0).toUpperCase()}
                </span>
                <div className="gg-reservation-customer">
                  <strong>{reserva.cliente || `Reserva #${reserva.id}`}</strong>
                  <span>{mostrarFecha(reserva.fecha)}</span>
                </div>
                <span className="gg-status-pill">{reserva.estado || 'Pendiente'}</span>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default DashboardAdmin;
