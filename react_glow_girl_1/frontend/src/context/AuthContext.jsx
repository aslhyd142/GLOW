import { createContext, useContext, useMemo, useState } from 'react';
import { iniciarSesion } from '../api/authService.js';
import { getAccountRole } from '../hooks/accountRole.js';

const AuthContext = createContext(null);

function esUsuarioValido(usuarioGuardado) {
  if (!usuarioGuardado || typeof usuarioGuardado !== 'object') return false;
  const rolNormalizado = getAccountRole(usuarioGuardado);
  if (!rolNormalizado) return false;

  if (rolNormalizado === 'specialist') {
    const idTrabajador =
      usuarioGuardado.id_trab ?? usuarioGuardado.idTrabajador ?? usuarioGuardado.trabajadorId;
    return Boolean(idTrabajador);
  }

  return true;
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const token = localStorage.getItem('token');
    const rawUsuario = localStorage.getItem('usuario');
    if (!token || !rawUsuario) return null;

    try {
      const usuarioGuardado = JSON.parse(rawUsuario);
      if (!esUsuarioValido(usuarioGuardado)) {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        return null;
      }
      return usuarioGuardado;
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      return null;
    }
  });

  async function login(email, password) {
    const respuesta = await iniciarSesion(email, password);
    const usuarioRecibido = respuesta?.usuario;

    if (!respuesta?.token || !esUsuarioValido(usuarioRecibido)) {
      throw new Error('La respuesta del servidor no contiene una sesión válida.');
    }

    localStorage.setItem('token', respuesta.token);
    localStorage.setItem('usuario', JSON.stringify(usuarioRecibido));
    setUsuario(usuarioRecibido);
    return usuarioRecibido;
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  }

  const value = useMemo(() => ({ usuario, login, logout }), [usuario]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return contexto;
}
