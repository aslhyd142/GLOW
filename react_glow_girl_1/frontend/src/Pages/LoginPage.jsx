import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import GlowGirlLogo from '../components/common/GlowGirlLogo.jsx';
import { getAccountRole } from '../hooks/accountRole.js';

const TIPOS_CUENTA = [
  { id: 'cliente', label: 'Cliente', icon: 'bi-person' },
  { id: 'propietario', label: 'Salon Manager', icon: 'bi-shop' },
  { id: 'especialista', label: 'Especialista en Belleza', icon: 'bi-shield-check' },
];

function LoginPage() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tipoParametro = searchParams.get('tipo');
  const tipoNormalizado = tipoParametro === 'admin' ? 'propietario' : tipoParametro;
  const tipoInicial = TIPOS_CUENTA.some((tipo) => tipo.id === tipoNormalizado)
    ? tipoNormalizado
    : 'cliente';
  const [tipoCuenta, setTipoCuenta] = useState(tipoInicial);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const cuentaSeleccionada = TIPOS_CUENTA.find((item) => item.id === tipoCuenta);

  async function manejarEnvio(evento) {
    evento.preventDefault();
    setError('');

    setEnviando(true);
    try {
      const usuario = await login(email.trim(), password);
      const rolEsperado = {
        propietario: 'manager',
        especialista: 'specialist',
        cliente: 'client',
      }[tipoCuenta];

      if (getAccountRole(usuario) !== rolEsperado) {
        logout();
        setError(`Esta cuenta no tiene el perfil de ${cuentaSeleccionada?.label}.`);
        return;
      }

      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.mensaje ||
          'No se pudo conectar con el servidor. Verifica que el backend esté corriendo.'
      );
    } finally {
      setEnviando(false);
    }
  }

  function cerrarModal(evento) {
    if (evento.target === evento.currentTarget) navigate('/');
  }

  return (
    <div className="gg-auth-overlay" onMouseDown={cerrarModal}>
      <section
        className="gg-auth-dialog gg-login-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gg-login-title"
      >
        <button type="button" className="gg-auth-close" onClick={() => navigate('/')} aria-label="Cerrar">
          <i className="bi bi-x-lg" aria-hidden="true" />
        </button>
        <div className="gg-auth-heading">
          <GlowGirlLogo />
          <h1 id="gg-login-title">Bienvenida de vuelta</h1>
          <p>Inicia sesión en Glow Girl</p>
        </div>

        <div className="mb-3">
          <label className="form-label gg-form-label">Tipo de cuenta</label>
          <div className="row g-2">
            {TIPOS_CUENTA.map((rol) => {
              const activo = tipoCuenta === rol.id;
              return (
                <div className="col-4" key={rol.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setTipoCuenta(rol.id);
                      setError('');
                    }}
                    className={`gg-role-option${activo ? ' active' : ''}`}
                    aria-pressed={activo}
                  >
                    <i className={`bi ${rol.icon}`} aria-hidden="true" />
                    <span>{rol.label}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 small gg-alert" role="alert">{error}</div>}

        <form onSubmit={manejarEnvio}>
          <div className="mb-3">
            <label className="form-label gg-field-label" htmlFor="login-email">Correo electrónico *</label>
            <input
              id="login-email"
              type="email"
              className="form-control gg-input"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(evento) => setEmail(evento.target.value)}
              required
              autoComplete="username"
              autoFocus
            />
          </div>

          <div className="mb-4">
            <label className="form-label gg-field-label" htmlFor="login-password">Contraseña *</label>
            <div className="input-group">
              <input
                id="login-password"
                type={verPassword ? 'text' : 'password'}
                className="form-control gg-input gg-password-input"
                placeholder="••••••••"
                value={password}
                onChange={(evento) => setPassword(evento.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="btn gg-password-toggle"
                onClick={() => setVerPassword((anterior) => !anterior)}
                aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                <i className={`bi ${verPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
              </button>
            </div>
          </div>

          <button type="submit" className="gg-login-submit" disabled={enviando}>
            {enviando ? 'Ingresando...' : `Ingresar como ${cuentaSeleccionada?.label}`}
          </button>
        </form>

        <div className="gg-login-help">¿Olvidaste tu contraseña?</div>
        <div className="gg-login-register">
          ¿No tienes cuenta? <Link to="/register">Regístrate gratis</Link>
        </div>
      </section>
    </div>
  );
}

export default LoginPage;
