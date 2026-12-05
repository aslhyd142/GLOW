import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';

const TITULOS = {
  clientes: 'Clientes',
  peluquerias: 'Peluquerías',
  categorias: 'Categorías',
  salones: 'Salones',
  fotos_sede: 'Fotos de sedes',
  servicios: 'Servicios',
  fotos_servicios: 'Fotos de servicios',
  trabajadores: 'Trabajadores',
  trabajador_servicios: 'Servicios por especialista',
  horarios: 'Horarios',
  reservas: 'Reservas',
  reserva_servicios: 'Detalle de reservas',
};

const RECURSOS_CON_ESTADO = ['salones', 'trabajadores', 'horarios', 'reservas'];

function esEstadoActivo(valorActual) {
  return ['activa', 'activo', 'disponible', 'confirmada'].includes(
    String(valorActual || '').trim().toLowerCase()
  );
}

function obtenerSiguienteEstado(valorActual) {
  const actual = String(valorActual || '').trim().toLowerCase();
  if (actual === 'activa') return 'Inactiva';
  if (actual === 'inactiva') return 'Activa';
  if (actual === 'activo') return 'Inactivo';
  if (actual === 'inactivo') return 'Activo';
  if (actual === 'disponible') return 'No disponible';
  if (actual === 'no disponible') return 'Disponible';
  if (actual === 'pendiente') return 'Confirmada';
  if (actual === 'confirmada') return 'Cancelada';
  return 'Activo';
}

function AdminResourcePage() {
  const { resource } = useParams();
  const [datos, setDatos] = useState([]);
  const [config, setConfig] = useState(null);
  const [options, setOptions] = useState({});
  const [registro, setRegistro] = useState({});
  const [editando, setEditando] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const titulo = TITULOS[resource];
  const columns = config?.columns || [];
  const soportaEstado = RECURSOS_CON_ESTADO.includes(resource);

  const consultar = useCallback(async () => {
    const [dataResponse, metaResponse] = await Promise.all([
      api.get(`/admin/${resource}`),
      api.get('/admin/resources'),
    ]);
    return {
      datos: Array.isArray(dataResponse.data) ? dataResponse.data : [],
      config: metaResponse.data?.resources?.[resource] || null,
      options: metaResponse.data?.options || {},
    };
  }, [resource]);

  useEffect(() => {
    let activa = true;
    setCargando(true);
    setError('');
    setEditando(null);
    setRegistro({});

    consultar()
      .then(({ datos: nuevosDatos, config: nuevaConfig, options: nuevasOptions }) => {
        if (!activa) return;
        setDatos(nuevosDatos);
        setConfig(nuevaConfig);
        setOptions(nuevasOptions);
      })
      .catch((err) => {
        if (activa) {
          setError(err.response?.data?.mensaje || 'No se pudieron cargar los registros.');
        }
      })
      .finally(() => {
        if (activa) setCargando(false);
      });

    return () => {
      activa = false;
    };
  }, [consultar]);

  async function cargar() {
    setCargando(true);
    setError('');
    try {
      const { datos: nuevosDatos, config: nuevaConfig, options: nuevasOptions } = await consultar();
      setDatos(nuevosDatos);
      setConfig(nuevaConfig);
      setOptions(nuevasOptions);
    } catch (err) {
      setError(err.response?.data?.mensaje || 'No se pudieron cargar los registros.');
    } finally {
      setCargando(false);
    }
  }

  function empezarEdicion(row) {
    const values = {};
    (config?.fields || []).forEach((field) => {
      let value = row[field.name] ?? '';
      if (field.type === 'datetime-local') value = String(value).replace(' ', 'T').slice(0, 16);
      if (field.type === 'time') value = String(value).slice(0, 5);
      if (field.type === 'date') value = String(value).slice(0, 10);
      values[field.name] = value;
    });
    setEditando(row.id);
    setRegistro(values);
    setError('');
  }

  function cancelarEdicion() {
    setEditando(null);
    setRegistro({});
    setError('');
  }

  async function guardar(event) {
    event.preventDefault();
    setGuardando(true);
    setError('');
    try {
      if (editando === null) {
        await api.post(`/admin/${resource}`, registro);
      } else {
        await api.put(`/admin/${resource}/${encodeURIComponent(editando)}`, registro);
      }
      setRegistro({});
      setEditando(null);
      await cargar();
    } catch (err) {
      setError(err.response?.data?.mensaje || 'No se pudo guardar el registro.');
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarEstado(row) {
    const activoActual = esEstadoActivo(row.estado);
    const accionTexto = activoActual ? 'desactivar' : 'activar';
    if (!window.confirm(`¿Seguro que quieres ${accionTexto} el registro #${row.id}?`)) return;

    const nuevoEstado = obtenerSiguienteEstado(row.estado);
    setError('');
    try {
      await api.patch(`/admin/${resource}/${encodeURIComponent(row.id)}/estado`, {
        estado: nuevoEstado,
      });
      await cargar();
    } catch (err) {
      setError(err.response?.data?.mensaje || 'No se pudo cambiar el estado del registro.');
    }
  }

  async function eliminar(row) {
    if (!window.confirm(`¿Eliminar el registro #${row.id}?`)) return;
    setError('');
    try {
      await api.delete(`/admin/${resource}/${encodeURIComponent(row.id)}`);
      await cargar();
    } catch (err) {
      setError(err.response?.data?.mensaje || 'No se pudo eliminar el registro.');
    }
  }

  if (!titulo) {
    return <div className="alert alert-warning">El módulo solicitado no existe.</div>;
  }

  return (
    <section className="gg-resource-page">
      <div className="gg-page-heading">
        <div>
          <span className="gg-eyebrow">ADMINISTRACIÓN GENERAL</span>
          <h1>Gestión de {titulo.toLowerCase()}</h1>
          <p>Administra la información de {titulo.toLowerCase()} en Glow Girl.</p>
        </div>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      {config && (
        <form className="card gg-resource-form mb-4" onSubmit={guardar}>
          <div className="card-header gg-resource-card-heading">
            {editando === null ? `Agregar ${titulo.toLowerCase()}` : `Editar ${titulo.toLowerCase()}`}
          </div>
          <div className="card-body gg-resource-card-body">
            <div className="row g-3">
              {(config.fields || []).map((field) => {
                const fieldOptions = field.optionsFrom
                  ? options[field.optionsFrom] || []
                  : (field.options || []).map((option) =>
                    typeof option === 'string'
                      ? { value: option, label: option }
                      : option
                  );
                const isSelect = Boolean(field.optionsFrom || field.options?.length);
                return (
                  <div className="col-md-6 col-xl-4" key={field.name}>
                    <label className="form-label" htmlFor={field.name}>{field.label}</label>
                    {isSelect ? (
                      <select
                        id={field.name}
                        className="form-select"
                        value={registro[field.name] ?? ''}
                        onChange={(event) => setRegistro({ ...registro, [field.name]: event.target.value })}
                        required={field.required}
                      >
                        <option value="">Selecciona...</option>
                        {fieldOptions.map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={field.name}
                        className="form-control"
                        type={field.type || 'text'}
                        step={field.type === 'number' ? 'any' : undefined}
                        value={registro[field.name] ?? ''}
                        onChange={(event) => setRegistro({ ...registro, [field.name]: event.target.value })}
                        required={field.required}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="card-footer gg-resource-card-footer d-flex gap-2">
            <button type="submit" className="btn gg-primary-button" disabled={guardando}>
              {guardando ? 'Guardando...' : editando === null ? 'Crear' : 'Guardar cambios'}
            </button>
            {editando !== null && (
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={cancelarEdicion}
              >
                Cancelar edición
              </button>
            )}
          </div>
        </form>
      )}

      <div className="card gg-resource-table-card">
        <div className="card-header gg-resource-card-heading">{titulo} registrados</div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                {columns.map((column) => (
                  <th key={column}>
                    {config?.fields?.find((field) => field.name === column)?.label || column.replaceAll('_', ' ')}
                  </th>
                ))}
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr><td colSpan={columns.length + 1} className="text-center py-4">Cargando...</td></tr>
              ) : datos.length === 0 ? (
                <tr><td colSpan={columns.length + 1} className="text-center text-muted py-4">No hay registros.</td></tr>
              ) : datos.map((row) => {
                const estaActivo = esEstadoActivo(row.estado);
                return (
                  <tr key={row.id}>
                    {columns.map((column) => {
                      const field = config?.fields?.find((item) => item.name === column);
                      const fieldOptions = field?.optionsFrom ? options[field.optionsFrom] || [] : [];
                      const option = fieldOptions.find(
                        (item) => String(item.value) === String(row[column])
                      );
                      return <td key={column}>{option?.label ?? row[column] ?? '—'}</td>;
                    })}
                    <td className="text-end text-nowrap">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => empezarEdicion(row)}
                      >
                        Editar
                      </button>
                      {soportaEstado && 'estado' in row && (
                        <button
                          type="button"
                          className={`btn btn-sm me-2 ${estaActivo ? 'btn-outline-warning' : 'btn-outline-success'}`}
                          onClick={() => cambiarEstado(row)}
                        >
                          {estaActivo ? 'Desactivar' : 'Activar'}
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => eliminar(row)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default AdminResourcePage;