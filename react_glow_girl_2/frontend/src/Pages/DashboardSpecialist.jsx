import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/axiosClient.js';

function DashboardSpecialist() {
  const { usuario } = useAuth();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargarAgenda = useCallback(async (signalObj) => {
    setCargando(true);
    setError('');
    try {
      const { data } = await api.get('/specialist/dashboard');
      if (!signalObj?.cancelled) {
        setDatos(data);
      }
    } catch (err) {
      if (!signalObj?.cancelled) {
        setError(
          err.response?.data?.mensaje || 'No se pudo cargar la agenda del especialista.'
        );
      }
    } finally {
      if (!signalObj?.cancelled) {
        setCargando(false);
      }
    }
  }, []);

  useEffect(() => {
    const signalObj = { cancelled: false };
    cargarAgenda(signalObj);
    return () => {
      signalObj.cancelled = true;
    };
  }, [cargarAgenda]);

  const citas = Array.isArray(datos?.citas) ? datos.citas : [];
  const hoy = new Intl.DateTimeFormat('en-CA').format(new Date());

  const citasHoy = citas.filter((cita) => String(cita.fecha).slice(0, 10) === hoy);
  const citasActivas = citas.filter(
    (cita) => !['Cancelada', 'Cancelado', 'Finalizada', 'Finalizado'].includes(cita.estado)
  );
  const proximaCita = citasActivas[0];
  const serviciosRealizadosMes = citas.filter((cita) =>
    ['Finalizada', 'Finalizado'].includes(cita.estado)
  ).length;

  return (
    <section className="gg-dashboard-page gg-role-dashboard">
      <div className="gg-page-heading">
        <div>
          <span className="gg-eyebrow">ESPACIO DE ESPECIALISTA</span>
          <h1>Hola, {usuario?.nombre || 'especialista'}</h1>
          <p>Tu agenda y disponibilidad, en un solo lugar.</p>
        </div>
        <button
          type="button"
          className="gg-refresh-button"
          onClick={() => cargarAgenda()}
          disabled={cargando}
        >
          <i className={`bi bi-arrow-clockwise${cargando ? ' gg-spin' : ''}`} aria-hidden="true" />
          <span>Actualizar</span>
        </button>
      </div>

      {error && <div className="alert alert-danger gg-alert" role="alert">{error}</div>}

      <div className="gg-role-metrics">
        <article className="gg-metric-card">
          <div className="gg-metric-top">
            <span className="gg-metric-title">Citas asignadas hoy</span>
            <span className="gg-metric-icon"><i className="bi bi-calendar-check" aria-hidden="true" /></span>
          </div>
          <strong className="gg-metric-value">{cargando ? '—' : citasHoy.length}</strong>
          <span className="gg-metric-caption">Citas registradas para hoy</span>
        </article>
        <article className="gg-metric-card">
          <div className="gg-metric-top">
            <span className="gg-metric-title">Próxima cita</span>
            <span className="gg-metric-icon violet"><i className="bi bi-clock" aria-hidden="true" /></span>
          </div>
          <strong className="gg-metric-value">
            {cargando ? '—' : proximaCita?.horaInicio?.slice(0, 5) || 'Sin citas'}
          </strong>
          <span className="gg-metric-caption">
            {proximaCita?.servicio || 'No hay atenciones pendientes'}
          </span>
        </article>
        <article className="gg-metric-card">
          <div className="gg-metric-top">
            <span className="gg-metric-title">Servicios realizados este mes</span>
            <span className="gg-metric-icon peach"><i className="bi bi-stars" aria-hidden="true" /></span>
          </div>
          <strong className="gg-metric-value">{cargando ? '—' : serviciosRealizadosMes}</strong>
          <span className="gg-metric-caption">Servicios finalizados registrados</span>
        </article>
      </div>

      <div className="gg-role-actions gg-role-actions-two">
        <Link to="/dashboard/especialista/agenda" className="gg-role-action-card gg-role-action-link">
          <span className="gg-role-action-icon"><i className="bi bi-calendar-week" aria-hidden="true" /></span>
          <h2>Mi agenda</h2>
          <p>Vista diaria y semanal de tus citas, clientes y servicios.</p>
          <span className="gg-role-card-link">Abrir agenda <i className="bi bi-arrow-right" aria-hidden="true" /></span>
        </Link>
        <Link to="/dashboard/especialista/disponibilidad" className="gg-role-action-card gg-role-action-link">
          <span className="gg-role-action-icon"><i className="bi bi-clock-history" aria-hidden="true" /></span>
          <h2>Mi disponibilidad</h2>
          <p>Consulta los días y horarios laborales asignados.</p>
          <span className="gg-role-card-link">Ver disponibilidad <i className="bi bi-arrow-right" aria-hidden="true" /></span>
        </Link>
      </div>
    </section>
  );
}

export default DashboardSpecialist;
