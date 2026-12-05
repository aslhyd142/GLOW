import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GlowGirlLogo from '../components/common/GlowGirlLogo.jsx';
import { registrarCuenta } from '../api/authService.js';

function RegisterPage() {
  const navigate = useNavigate();
  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [documento, setDocumento] = useState('');
  const [tipoDocumento, setTipoDocumento] = useState('CC');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [error, setError] = useState('');
  const [registrado, setRegistrado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function manejarRegistro(evento) {
    evento.preventDefault();
    setError('');

    if (password !== confirmacion) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('La contraseña debe tener mínimo 8 caracteres, una mayúscula y un número.');
      return;
    }

    setEnviando(true);
    try {
      await registrarCuenta({
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
        documento: documento.trim(),
        telefono: telefono.trim(),
        tipoDocumento,
        email: email.trim(),
        password,
      });
      setRegistrado(true);
    } catch (err) {
      setError(
        err?.response?.data?.mensaje ||
          'No se pudo crear la cuenta. Verifica que el servidor esté disponible.'
      );
    } finally {
      setEnviando(false);
    }
  }

  function cerrarModal(evento) {
    if (evento.target === evento.currentTarget) navigate('/');
  }

  return (
    <div className="gg-auth-overlay gg-register-overlay" onMouseDown={cerrarModal}>
      <section
        className="gg-auth-dialog gg-register-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gg-register-title"
      >
        <button type="button" className="gg-auth-close" onClick={() => navigate('/')} aria-label="Cerrar">
          <i className="bi bi-x-lg" aria-hidden="true" />
        </button>

        {registrado ? (
          <div className="gg-register-success">
            <span className="gg-register-success-icon"><i className="bi bi-check-lg" aria-hidden="true" /></span>
            <h1 id="gg-register-title">Cuenta creada</h1>
            <p>Tu cuenta de cliente quedó registrada en Glow Girl.</p>
            <p className="gg-register-note">Ya puedes iniciar sesión para acceder a tu espacio de cliente.</p>
            <Link className="gg-login-submit gg-success-link" to="/login?tipo=cliente">Iniciar sesión</Link>
          </div>
        ) : (
          <>
            <div className="gg-auth-heading gg-register-heading">
              <GlowGirlLogo />
              <h1 id="gg-register-title">Crea tu cuenta</h1>
              <p>Únete a la comunidad de belleza</p>
            </div>

            <div className="gg-client-note">
              <i className="bi bi-stars" aria-hidden="true" />
              <span><strong>Solo para clientes</strong><br />¿Tienes un salón? Usa <Link to="/login?tipo=propietario">Ingresar como Salon Manager</Link>.</span>
            </div>

            {error && <div className="alert alert-danger py-2 small gg-alert" role="alert">{error}</div>}

            <form onSubmit={manejarRegistro}>
              <div className="mb-3">
                <label className="form-label gg-field-label" htmlFor="register-name">Nombres *</label>
                <input
                  id="register-name"
                  className="form-control gg-input"
                  type="text"
                  placeholder="Tus nombres"
                  value={nombres}
                  onChange={(evento) => setNombres(evento.target.value)}
                  maxLength={150}
                  autoComplete="given-name"
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label gg-field-label" htmlFor="register-surname">Apellidos *</label>
                <input
                  id="register-surname"
                  className="form-control gg-input"
                  type="text"
                  placeholder="Tus apellidos"
                  value={apellidos}
                  onChange={(evento) => setApellidos(evento.target.value)}
                  maxLength={50}
                  autoComplete="family-name"
                  required
                />
              </div>

              <div className="row g-2 mb-3">
                <div className="col-5">
                  <label className="form-label gg-field-label" htmlFor="register-document-type">Tipo *</label>
                  <select
                    id="register-document-type"
                    className="form-select gg-input"
                    value={tipoDocumento}
                    onChange={(evento) => setTipoDocumento(evento.target.value)}
                    required
                  >
                    <option value="CC">CC</option>
                    <option value="CE">CE</option>
                    <option value="TI">TI</option>
                    <option value="Pasaporte">Pasaporte</option>
                  </select>
                </div>
                <div className="col-7">
                  <label className="form-label gg-field-label" htmlFor="register-document">Documento *</label>
                  <input
                    id="register-document"
                    className="form-control gg-input"
                    type="text"
                    value={documento}
                    onChange={(evento) => setDocumento(evento.target.value)}
                    maxLength={20}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label gg-field-label" htmlFor="register-phone">Teléfono *</label>
                <input
                  id="register-phone"
                  className="form-control gg-input"
                  type="tel"
                  placeholder="300 000 0000"
                  value={telefono}
                  onChange={(evento) => setTelefono(evento.target.value)}
                  maxLength={11}
                  autoComplete="tel"
                  required
                />
                <small className="gg-register-note">Este dato es requerido para crear tu perfil en Glow Girl.</small>
              </div>

              <div className="mb-3">
                <label className="form-label gg-field-label" htmlFor="register-email">Correo electrónico *</label>
                <input
                  id="register-email"
                  className="form-control gg-input"
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={email}
                  onChange={(evento) => setEmail(evento.target.value)}
                  maxLength={150}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label gg-field-label" htmlFor="register-password">Contraseña *</label>
                <div className="input-group">
                  <input
                    id="register-password"
                    className="form-control gg-input gg-password-input"
                    type={verPassword ? 'text' : 'password'}
                    placeholder="Mínimo 8 caracteres, una mayúscula y un número"
                    value={password}
                    onChange={(evento) => setPassword(evento.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    pattern="(?=.*[A-Z])(?=.*[0-9]).{8,}"
                    title="Usa mínimo 8 caracteres, una mayúscula y un número."
                    required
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

              <div className="mb-3">
                <label className="form-label gg-field-label" htmlFor="register-confirm">Confirmar contraseña *</label>
                <input
                  id="register-confirm"
                  className="form-control gg-input"
                  type={verPassword ? 'text' : 'password'}
                  placeholder="Repite tu contraseña"
                  value={confirmacion}
                  onChange={(evento) => setConfirmacion(evento.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>

              <button type="submit" className="gg-login-submit" disabled={enviando}>
                {enviando ? 'Creando cuenta...' : 'Crear cuenta de cliente'}
              </button>
            </form>

            <div className="gg-login-register">
              ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default RegisterPage;
