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
      description: 'Selecciona sede, servicio, especialista, fecha y horario para confirmar tu cita.',
      icon: 'bi-calendar-plus',
    },
    'proximas-citas': {
      eyebrow: 'MIS RESERVAS',
      title: 'Próximas citas',
      description: 'Consulta fechas, horarios, especialistas y estados de tus próximas visitas.',
      icon: 'bi-calendar-heart',
    },
    historial: {
      eyebrow: 'MIS ATENCIONES',
      title: 'Historial de atenciones',
      description: 'Revisa los servicios realizados y vuelve a agendar tus favoritos.',
      icon: 'bi-clock-history',
    },
    perfil: {
      eyebrow: 'MI CUENTA',
      title: 'Mi perfil',
      description: 'Actualiza tu información personal y tus datos de contacto.',
      icon: 'bi-person-vcard',
    },
  },
  specialist: {
    agenda: {
      eyebrow: 'MI TRABAJO',
      title: 'Mi agenda',
      description: 'Consulta las citas del día o de la semana y sus detalles.',
      icon: 'bi-calendar-week',
    },
    disponibilidad: {
      eyebrow: 'MI TRABAJO',
      title: 'Mi disponibilidad',
      description: 'Consulta tus días y horas laborales asignados.',
      icon: 'bi-clock-history',
    },
  },
};

function mostrarFecha(fecha) {
  if (!fecha) return 'Fecha pendiente';
  const parsed = new Date(`${String(fecha).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return String(fecha);
  return new Intl.DateTimeFormat('es-CO', { dateStyle: 'long' }).format(parsed);
}

function mostrarHora12(hora) {
  if (!hora) return '';
  const [hStr, mStr] = String(hora).split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return String(hora);
  const m = mStr || '00';
  const sufijo = h >= 12 ? 'PM' : 'AM';
  const hora12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hora12).padStart(2, '0')}:${m} ${sufijo}`;
}

function crearFranjasFallback(inicio = 8, fin = 19) {
  const lista = [];
  for (let h = inicio; h < fin; h++) {
    const ini24 = `${String(h).padStart(2, '0')}:00:00`;
    const fin24 = `${String(h + 1).padStart(2, '0')}:00:00`;
    lista.push({
      id_slot: `fb_${h}`,
      hora_ini: ini24,
      hora_fin: fin24,
      etiqueta: `${mostrarHora12(ini24)} - ${mostrarHora12(fin24)}`,
    });
  }
  return lista;
}

const FRANJAS_RESPALDO = crearFranjasFallback(8, 19);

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
  const [exito, setExito] = useState('');
  const [recarga, setRecarga] = useState(0);
  const [guardando, setGuardando] = useState(false);

  const [formReserva, setFormReserva] = useState({
    id_sede: '',
    id_servicio: '',
    id_trab: '',
    fecha: '',
    hora_ini: '',
    hora_fin: '',
  });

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
  }, [role, section, recarga]);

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

  const sedes = datos?.sedes || [];
  const servicios = datos?.servicios || [];
  const trabajadores = datos?.trabajadores || [];
  const ocupados = datos?.ocupados || [];

  const franjasSede = formReserva.id_sede ? datos?.franjasPorSede?.[formReserva.id_sede] : null;
  const franjas = (Array.isArray(franjasSede) && franjasSede.length > 0)
    ? franjasSede
    : (Array.isArray(datos?.franjasDefecto) && datos.franjasDefecto.length > 0)
      ? datos.franjasDefecto
      : FRANJAS_RESPALDO;

  const trabajadoresDeSede = formReserva.id_sede
    ? trabajadores.filter((t) => String(t.id_sede) === String(formReserva.id_sede))
    : trabajadores;

  const trabajadoresPorServicio = formReserva.id_servicio
    ? trabajadoresDeSede.filter(
        (t) => Array.isArray(t.servicios_ids) && t.servicios_ids.includes(Number(formReserva.id_servicio))
      )
    : trabajadoresDeSede;

  const listaTrabajadores = trabajadoresPorServicio.length > 0
    ? trabajadoresPorServicio
    : trabajadoresDeSede;

  function estaOcupado(horaIni) {
    if (!formReserva.id_trab || !formReserva.fecha) return false;
    return ocupados.some(
      (o) =>
        String(o.id_trab) === String(formReserva.id_trab) &&
        String(o.fecha).slice(0, 10) === formReserva.fecha &&
        String(o.hora_ini).slice(0, 5) === String(horaIni).slice(0, 5)
    );
  }

  async function agendarCita(e) {
    e.preventDefault();
    setError('');
    setExito('');
    setGuardando(true);
    try {
      const { data } = await api.post('/client/reservas', formReserva);
      setExito(data?.mensaje || 'Cita agendada correctamente.');
      setFormReserva({
        id_sede: '',
        id_servicio: '',
        id_trab: '',
        fecha: '',
        hora_ini: '',
        hora_fin: '',
      });
      setRecarga((prev) => prev + 1);
    } catch (err) {
      setError(err.response?.data?.mensaje || 'No se pudo agendar la cita.');
    } finally {
      setGuardando(false);
    }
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
          {exito && <div className="alert alert-success gg-alert" role="status">{exito}</div>}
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
          ) : section === 'reserva-nueva' ? (
            <>
              <form className="card border-0 shadow-sm p-4" onSubmit={agendarCita}>
                <h2 className="h5 mb-3">Agenda tu cita</h2>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="res-sede">Sede *</label>
                    <select
                      id="res-sede"
                      className="form-select"
                      value={formReserva.id_sede}
                      onChange={(e) => setFormReserva({
                        ...formReserva,
                        id_sede: e.target.value,
                        id_trab: '',
                        hora_ini: '',
                        hora_fin: '',
                      })}
                      required
                    >
                      <option value="">Selecciona una sede...</option>
                      {sedes.map((s, idx) => (
                        <option key={`sede-${s.id_sede}-${idx}`} value={s.id_sede}>
                          {s.nombre_sede} ({s.ciudad})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label" htmlFor="res-servicio">Servicio *</label>
                    <select
                      id="res-servicio"
                      className="form-select"
                      value={formReserva.id_servicio}
                      onChange={(e) => setFormReserva({ ...formReserva, id_servicio: e.target.value, id_trab: '' })}
                      required
                    >
                      <option value="">Selecciona un servicio...</option>
                      {servicios.map((srv, idx) => (
                        <option key={`srv-${srv.id}-${idx}`} value={srv.id}>
                          {srv.nombre} — {mostrarValor(srv.precio)} ({srv.duracion} min)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label" htmlFor="res-trabajador">Especialista *</label>
                    <select
                      id="res-trabajador"
                      className="form-select"
                      value={formReserva.id_trab}
                      onChange={(e) => setFormReserva({ ...formReserva, id_trab: e.target.value, hora_ini: '', hora_fin: '' })}
                      required
                    >
                      <option value="">Selecciona especialista...</option>
                      {listaTrabajadores.map((t, idx) => (
                        <option key={`trab-${t.id_trab}-${idx}`} value={t.id_trab}>
                          {t.nom_tra} {t.ape_trab}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-3">
                    <label className="form-label" htmlFor="res-fecha">Fecha *</label>
                    <input
                      id="res-fecha"
                      type="date"
                      className="form-control"
                      value={formReserva.fecha}
                      onChange={(e) => setFormReserva({ ...formReserva, fecha: e.target.value, hora_ini: '', hora_fin: '' })}
                      required
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label" htmlFor="res-horario">Horario disponible (AM / PM) *</label>
                    <select
                      id="res-horario"
                      className="form-select"
                      value={formReserva.hora_ini}
                      onChange={(e) => {
                        const elegida = franjas.find((f) => f.hora_ini === e.target.value);
                        setFormReserva({
                          ...formReserva,
                          hora_ini: e.target.value,
                          hora_fin: elegida ? elegida.hora_fin : '',
                        });
                      }}
                      required
                    >
                      <option value="">Selecciona hora...</option>
                      {franjas.map((f, idx) => {
                        const ocupado = estaOcupado(f.hora_ini);
                        return (
                          <option key={`${f.id_slot}-${idx}`} value={f.hora_ini} disabled={ocupado}>
                            {f.etiqueta}
                            {ocupado ? ' (Ocupado)' : ''}
                          </option>
                        );
                      })}
                    </select>
                    <small className="text-muted">{franjas.length} franjas horarias cargadas</small>
                  </div>
                </div>

                <div className="mt-4">
                  <button type="submit" className="btn gg-primary-button" disabled={guardando}>
                    {guardando ? 'Agendando...' : 'Confirmar cita'}
                  </button>
                </div>
              </form>

              {servicios.length > 0 && (
                <div className="gg-role-actions">
                  {servicios.map((servicio, idx) => (
                    <article className="gg-role-action-card" key={`card-srv-${servicio.id}-${idx}`}>
                      <span className="gg-role-action-icon"><i className="bi bi-stars" aria-hidden="true" /></span>
                      <h2>{servicio.nombre}</h2>
                      <p>{servicio.descripcion}</p>
                      <p><strong>{servicio.categoria}</strong></p>
                      <p>{mostrarValor(servicio.precio)} · {servicio.duracion} minutos</p>
                    </article>
                  ))}
                </div>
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
                    {reservas.map((reserva, idx) => (
                      <article className="gg-reservation-row" key={`res-${reserva.id}-${idx}`}>
                        <span className="gg-reservation-avatar" aria-hidden="true">
                          <i className="bi bi-calendar-check" />
                        </span>
                        <div className="gg-reservation-customer">
                          <strong>{reserva.servicio} · {reserva.sede}</strong>
                          <span>
                            {mostrarFecha(reserva.fecha)} · {mostrarHora12(reserva.horaInicio)}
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
                {datos.horarios.map((horario, idx) => (
                  <article className="gg-role-action-card" key={`disp-${horario.value}-${idx}`}>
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
                  {datos.citas.map((cita, idx) => (
                    <article className="gg-reservation-row" key={`cita-${cita.id}-${idx}`}>
                      <span className="gg-reservation-avatar"><i className="bi bi-calendar-check" /></span>
                      <div className="gg-reservation-customer">
                        <strong>{cita.cliente} · {cita.servicio}</strong>
                        <span>
                          {mostrarFecha(cita.fecha)} · {mostrarHora12(cita.horaInicio)}
                          {' - '}{mostrarHora12(cita.horaFin)}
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
