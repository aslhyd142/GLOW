import { createContext, useContext, useMemo, useState } from 'react';
import { iniciarSesion } from '../api/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('token') && localStorage.getItem('usuario');
    if (!guardado) return null;

    try {
      const usuarioGuardado = JSON.parse(localStorage.getItem('usuario'));
      const rol = String(usuarioGuardado?.rol || '').trim().toUpperCase();
      if (rol === 'ESPECIALISTA' && !usuarioGuardado.id_trab) {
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

    localStorage.setItem('token', respuesta.token);
    localStorage.setItem('usuario', JSON.stringify(respuesta.usuario));
    setUsuario(respuesta.usuario);
    return respuesta.usuario;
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
