import { useEffect, useState } from 'react';
import api from '../api/axiosClient.js';
import { useAuth } from '../context/AuthContext.jsx';

const tarjetas = [
  { campo: 'total', titulo: 'Reservas registradas', icono: 'bi-calendar2-heart', tono: 'rose' },
  { campo: 'proximas', titulo: 'Próximas citas', icono: 'bi-calendar-check', tono: 'violet' },
  { campo: 'realizadas', titulo: 'Visitas realizadas', icono: 'bi-stars', tono: 'peach' },
];

function mostrarFecha(fecha) {
  if (!fecha) return 'Fecha pendiente';
  const parsed = new Date(`${String(fecha).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return String(fecha);
  return new Intl.DateTimeFormat('es-CO', { dateStyle: 'long' }).format(parsed);
}

function mostrarValor(valor) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(valor) || 0);
}

function DashboardClient() {
  const { usuario } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let activa = true;
    api.get('/client/dashboard')
      .then(({ data }) => {
        if (!activa) return;
        setDashboard(data);
        setError('');
      })
      .catch((err) => {
        if (activa) {
          setError(
            err.response?.data?.mensaje ||
              'No se pudo cargar tu información. Verifica la conexión con el servidor.'
          );
        }
      })
      .finally(() => {
        if (activa) setCargando(false);
      });

    return () => { activa = false; };
  }, [recarga]);

  function actualizar() {
    setCargando(true);
    setError('');
    setRecarga((anterior) => anterior + 1);
  }

  const reservas = dashboard?.reservas || [];
  const citasProximas = reservas.filter((reserva) => Number(reserva.esProxima) === 1);
  const visitasRealizadas = reservas.filter((reserva) => Number(reserva.realizada) === 1);
  const siguienteCita = citasProximas[0] || reservas.find(
    (r) => !['Cancelada', 'Cancelado', 'Finalizada', 'Finalizado'].includes(r.estado)
  );

  const resumen = {
    total: reservas.length,
    proximas: citasProximas.length,
    realizadas: visitasRealizadas.length,
  };
  const cliente = dashboard?.cliente;

  return (
    <section className="gg-dashboard-page">
      <div className="gg-page-heading">
        <div>
          <span className="gg-eyebrow">TU ESPACIO GLOW GIRL</span>
          <h1>Hola, {cliente?.nombres || usuario?.nombre || 'bienvenida'}</h1>
          <p>Tu información y tus reservas, directamente desde Glow Girl.</p>
        </div>
        <button type="button" className="gg-refresh-button" onClick={actualizar} disabled={cargando}>
          <i className={`bi bi-arrow-clockwise${cargando ? ' gg-spin' : ''}`} aria-hidden="true" />
          <span>Actualizar</span>
        </button>
      </div>

      {error && <div className="alert alert-danger gg-alert" role="alert">{error}</div>}

      {!cargando && siguienteCita && (
        <div className="alert alert-info d-flex align-items-center gap-3 gg-alert" role="status">
          <i className="bi bi-bell-fill fs-5" aria-hidden="true" />
          <div>
            <strong>Recordatorio de cita:</strong> tienes agendado{' '}
            <strong>{siguienteCita.servicio || 'tu servicio'}</strong> el{' '}
            <strong>{mostrarFecha(siguienteCita.fecha)}</strong> a las{' '}
            <strong>{String(siguienteCita.horaInicio || '').slice(0, 5) || 'hora por confirmar'}</strong>
            {siguienteCita.sede ? ` en ${siguienteCita.sede}` : ''}
            {siguienteCita.especialista ? ` con ${siguienteCita.especialista}` : ''}.
          </div>
        </div>
      )}

      <div className="gg-metrics-grid gg-role-metrics">
        {tarjetas.map(({ campo, titulo, icono, tono }) => (
          <article className="gg-metric-card" key={campo}>
            <div className="gg-metric-top">
              <span className="gg-metric-title">{titulo}</span>
              <span className={`gg-metric-icon ${tono}`}>
                <i className={`bi ${icono}`} aria-hidden="true" />
              </span>
            </div>
            <strong className="gg-metric-value">
              {cargando ? <span className="gg-loading-dash" aria-label="Cargando">—</span> : resumen[campo]}
            </strong>
            <span className="gg-metric-caption">Según tus registros</span>
          </article>
        ))}
      </div>

      <section className="gg-panel">
        <div className="gg-panel-heading">
          <div className="gg-panel-title">
            <span className="gg-panel-title-icon"><i className="bi bi-calendar2-heart" aria-hidden="true" /></span>
            <div>
              <h2>Mis reservas</h2>
              <p>Citas guardadas en la base de datos de Glow Girl</p>
            </div>
          </div>
        </div>
        {cargando ? (
          <div className="gg-empty-state">Cargando tus reservas...</div>
        ) : reservas.length === 0 ? (
          <div className="gg-empty-state">
            <span className="gg-empty-icon"><i className="bi bi-calendar-heart" aria-hidden="true" /></span>
            <strong>Aún no tienes reservas registradas</strong>
            <span>Cuando se registren citas asociadas a tu cuenta, aparecerán aquí.</span>
          </div>
        ) : (
          <div className="gg-reservations-list">
            {reservas.map((reserva) => (
              <article className="gg-reservation-row" key={reserva.id}>
                <span className="gg-reservation-avatar" aria-hidden="true">
                  <i className="bi bi-calendar-check" />
                </span>
                <div className="gg-reservation-customer">
                  <strong>{reserva.servicio} · {reserva.sede}</strong>
                  <span>
                    {mostrarFecha(reserva.fecha)} · {String(reserva.horaInicio).slice(0, 5)}
                    {' · '}{reserva.especialista} · {mostrarValor(reserva.total)}
                  </span>
                </div>
                <span className="gg-status-pill">{reserva.estado}</span>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="gg-panel">
        <div className="gg-panel-heading">
          <div className="gg-panel-title">
            <span className="gg-panel-title-icon"><i className="bi bi-person-vcard" aria-hidden="true" /></span>
            <div>
              <h2>Mi perfil</h2>
              <p>Datos vinculados a tu cuenta de Glow Girl</p>
            </div>
          </div>
        </div>
        {cargando ? (
          <div className="gg-empty-state">Cargando tu perfil...</div>
        ) : cliente ? (
          <div className="row g-3 p-4">
            <div className="col-md-6"><strong>Nombre:</strong> {cliente.nombres} {cliente.apellidos}</div>
            <div className="col-md-6"><strong>Correo:</strong> {cliente.correo}</div>
            <div className="col-md-6"><strong>Documento:</strong> {cliente.tipoDocumento} {cliente.documento}</div>
            <div className="col-md-6"><strong>Teléfono:</strong> {cliente.telefono}</div>
          </div>
        ) : (
          <div className="gg-empty-state">
            <strong>No hay un perfil de cliente vinculado</strong>
            <span>La cuenta debe estar relacionada con un registro de la tabla cliente.</span>
          </div>
        )}
      </section>
    </section>
  );
}

export default DashboardClient;

