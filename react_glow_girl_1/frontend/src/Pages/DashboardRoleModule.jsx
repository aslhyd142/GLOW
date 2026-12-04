import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { useAuth } from '../context/AuthContext.jsx';
import { getAccountRole } from '../hooks/accountRole.js';

const modulos = {
  client: {
    'reserva-nueva': {
      eyebrow: 'RESERVAS',
      title: 'Nueva reserva',
      description: 'Selecciona sede, servicios, especialista, fecha y hora para confirmar tu cita.',
      icon: 'bi-calendar-plus',
      requeridos: 'Sedes, catálogo de servicios, disponibilidad y creación de reservas.',
    },
    'proximas-citas': {
      eyebrow: 'MIS RESERVAS',
      title: 'Próximas citas',
      description: 'Consulta fechas, horarios, especialistas y estados de tus próximas visitas.',
      icon: 'bi-calendar-heart',
      requeridos: 'Consulta y cancelación de reservas asociadas a la cuenta del cliente.',
    },
    historial: {
      eyebrow: 'MIS ATENCIONES',
      title: 'Historial de atenciones',
      description: 'Revisa los servicios realizados y vuelve a agendar tus favoritos.',
      icon: 'bi-clock-history',
      requeridos: 'Historial de reservas y detalle de servicios del cliente.',
    },
    perfil: {
      eyebrow: 'MI CUENTA',
      title: 'Mi perfil',
      description: 'Actualiza tu información personal y tus datos de contacto.',
      icon: 'bi-person-vcard',
      requeridos: 'Consulta y actualización de perfil vinculado a la cuenta autenticada.',
    },
  },
  specialist: {
    agenda: {
      eyebrow: 'MI TRABAJO',
      title: 'Mi agenda',
      description: 'Consulta las citas del día o de la semana y sus detalles.',
      icon: 'bi-calendar-week',
      requeridos: 'Agenda filtrada por trabajador, cliente y servicios reservados.',
    },
    disponibilidad: {
      eyebrow: 'MI TRABAJO',
      title: 'Mi disponibilidad',
      description: 'Consulta tus días y horas laborales asignados.',
      icon: 'bi-clock-history',
      requeridos: 'Horarios asociados al trabajador autenticado.',
    },
  },
};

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

function DashboardRoleModule({ role }) {
  const { section } = useParams();
  const { usuario } = useAuth();
  const modulo = modulos[role]?.[section];
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!['client', 'specialist'].includes(role)) return undefined;

    let activa = true;
    setCargando(true);
    setError('');
    const endpoint = role === 'specialist'
      ? section === 'disponibilidad'
        ? '/specialist/options'
        : '/specialist/dashboard'
      : section === 'reserva-nueva'
        ? '/client/services'
        : '/client/dashboard';

    api.get(endpoint)
      .then(({ data }) => {
        if (activa) setDatos(data);
      })
      .catch((err) => {
        if (activa) {
          setError(
            err.response?.data?.mensaje ||
              'No se pudo cargar la información desde la base de datos.'
          );
        }
      })
      .finally(() => {
        if (activa) setCargando(false);
      });

    return () => { activa = false; };
  }, [role, section]);

  if (getAccountRole(usuario) !== role || !modulo) {
    return (
      <section className="gg-dashboard-page">
        <div className="alert alert-warning gg-alert" role="alert">
          Este módulo no está disponible para el perfil actual.
        </div>
        <Link className="gg-secondary-button" to="/dashboard">Volver a mi dashboard</Link>
      </section>
    );
  }

  return (
    <section className="gg-dashboard-page gg-role-module">
      <div className="gg-page-heading">
        <div>
          <span className="gg-eyebrow">{modulo.eyebrow}</span>
          <h1>{modulo.title}</h1>
          <p>{modulo.description}</p>
        </div>
        <Link className="gg-secondary-button" to="/dashboard">
          <i className="bi bi-arrow-left" aria-hidden="true" />Mi dashboard
        </Link>
      </div>

      {role === 'client' ? (
        <div className="d-grid gap-3">
          {error && <div className="alert alert-danger gg-alert" role="alert">{error}</div>}
          {cargando ? (
            <div className="gg-empty-state">Cargando información desde Glow Girl...</div>
          ) : section === 'perfil' && datos?.cliente ? (
            <div className="gg-role-module-card">
              <h2>Datos registrados</h2>
              <p><strong>Nombre:</strong> {datos.cliente.nombres} {datos.cliente.apellidos}</p>
              <p><strong>Correo:</strong> {datos.cliente.correo}</p>
              <p><strong>Documento:</strong> {datos.cliente.tipoDocumento} {datos.cliente.documento}</p>
              <p><strong>Teléfono:</strong> {datos.cliente.telefono}</p>
            </div>
          ) : section === 'reserva-nueva' && Array.isArray(datos) ? (
            <>
              <div className="gg-role-notice" role="status">
                <i className="bi bi-info-circle" aria-hidden="true" />
                <div>
                  <strong>Catálogo conectado</strong>
                  <span>Estos servicios se consultan desde Glow Girl. La creación de reservas en línea aún no está habilitada.</span>
                </div>
              </div>
              {datos.length ? (
                <div className="gg-role-actions">
                  {datos.map((servicio) => (
                    <article className="gg-role-action-card" key={servicio.id}>
                      <span className="gg-role-action-icon"><i className="bi bi-stars" aria-hidden="true" /></span>
                      <h2>{servicio.nombre}</h2>
                      <p>{servicio.descripcion}</p>
                      <p><strong>{servicio.categoria}</strong> · {servicio.sede}, {servicio.ciudad}</p>
                      <p>{mostrarValor(servicio.precio)} · {servicio.duracion} minutos</p>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="gg-empty-state">No hay servicios activos para mostrar.</div>
              )}
            </>
          ) : ['proximas-citas', 'historial'].includes(section) && Array.isArray(datos?.reservas) ? (
            (() => {
              const reservas = datos.reservas.filter((reserva) => (
                section === 'historial'
                  ? Number(reserva.realizada) === 1
                  : Number(reserva.esProxima) === 1
              ));
              return reservas.length ? (
                <div className="gg-panel">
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
                </div>
              ) : (
                <div className="gg-empty-state">
                  {section === 'historial'
                    ? 'Aún no tienes visitas finalizadas.'
                    : 'No tienes próximas citas registradas.'}
                </div>
              );
            })()
          ) : null}
        </div>
      ) : (
        <div className="d-grid gap-3">
          {error && <div className="alert alert-danger gg-alert" role="alert">{error}</div>}
          {cargando ? (
            <div className="gg-empty-state">Cargando información de especialista...</div>
          ) : section === 'disponibilidad' && Array.isArray(datos?.horarios) ? (
            datos.horarios.length ? (
              <div className="gg-role-actions">
                {datos.horarios.map((horario) => (
                  <article className="gg-role-action-card" key={horario.value}>
                    <span className="gg-role-action-icon"><i className="bi bi-clock" /></span>
                    <h2>{horario.label}</h2>
                    <p>Horario disponible para nuevas citas.</p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="gg-empty-state">No tienes horarios disponibles próximos.</div>
            )
          ) : section === 'agenda' && Array.isArray(datos?.citas) ? (
            datos.citas.length ? (
              <div className="gg-panel">
                <div className="gg-reservations-list">
                  {datos.citas.map((cita) => (
                    <article className="gg-reservation-row" key={cita.id}>
                      <span className="gg-reservation-avatar"><i className="bi bi-calendar-check" /></span>
                      <div className="gg-reservation-customer">
                        <strong>{cita.cliente} · {cita.servicio}</strong>
                        <span>
                          {mostrarFecha(cita.fecha)} · {String(cita.horaInicio).slice(0, 5)}
                          {' - '}{String(cita.horaFin).slice(0, 5)}
                        </span>
                      </div>
                      <span className="gg-status-pill">{cita.estado}</span>
                    </article>
                  ))}
                </div>
              </div>
            ) : (
              <div className="gg-empty-state">No tienes citas asignadas.</div>
            )
          ) : null}
        </div>
      )}
    </section>
  );
}

export default DashboardRoleModule;
