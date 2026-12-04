import axiosClient from './axiosClient.js';

export async function iniciarSesion(email, password) {
  const respuesta = await axiosClient.post('/auth/login', { email, password });
  return respuesta.data;
}

export async function registrarCuenta(datos) {
  const respuesta = await axiosClient.post('/auth/register', datos);
  return respuesta.data;
}

export async function obtenerPerfil() {
  const respuesta = await axiosClient.get('/auth/perfil');
  return respuesta.data;
}
