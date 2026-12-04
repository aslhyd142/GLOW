/**
 * Define las URLs (endpoints) de Glow Girl en un solo archivo
 * y las conecta con las funciones de auth.controller.js
 */

const express = require('express');
const router = express.Router();

// Controlador unificado de Glow Girl
const ctrl = require('../controllers/auth.controller');

// Middleware que protege rutas exigiendo un token JWT valido
const verifyToken = require('../middlewares/verificarToken');

// Rutas publicas
router.post('/login', ctrl.login);
router.post('/register', ctrl.register);

// Perfil y resumen del dashboard
router.get('/perfil', verifyToken, ctrl.perfil);
router.get('/dashboard', verifyToken, ctrl.resumenDashboard);

// Usuarios (Activar / Desactivar / CRUD)
router.get('/usuarios', verifyToken, ctrl.listarUsuarios);
router.post('/usuarios', verifyToken, ctrl.crearUsuario);
router.put('/usuarios/:id', verifyToken, ctrl.actualizarUsuario);
router.patch('/usuarios/:id/estado', verifyToken, ctrl.cambiarEstadoUsuario);
router.delete('/usuarios/:id', verifyToken, ctrl.eliminarUsuario);

// Categorias
router.get('/categorias', verifyToken, ctrl.listarCategorias);
router.post('/categorias', verifyToken, ctrl.crearCategoria);
router.put('/categorias/:id', verifyToken, ctrl.actualizarCategoria);
router.delete('/categorias/:id', verifyToken, ctrl.eliminarCategoria);

// Servicios
router.get('/servicios', verifyToken, ctrl.listarServicios);
router.post('/servicios', verifyToken, ctrl.crearServicio);
router.put('/servicios/:id', verifyToken, ctrl.actualizarServicio);
router.delete('/servicios/:id', verifyToken, ctrl.eliminarServicio);

// Sedes
router.get('/sedes', verifyToken, ctrl.listarSedes);
router.post('/sedes', verifyToken, ctrl.crearSede);
router.put('/sedes/:id', verifyToken, ctrl.actualizarSede);
router.patch('/sedes/:id/estado', verifyToken, ctrl.cambiarEstadoSede);
router.delete('/sedes/:id', verifyToken, ctrl.eliminarSede);

// Especialistas
router.get('/especialistas', verifyToken, ctrl.listarEspecialistas);
router.post('/especialistas', verifyToken, ctrl.crearEspecialista);
router.put('/especialistas/:id', verifyToken, ctrl.actualizarEspecialista);
router.patch('/especialistas/:id/estado', verifyToken, ctrl.cambiarEstadoEspecialista);
router.delete('/especialistas/:id', verifyToken, ctrl.eliminarEspecialista);

// Horarios y Reservas
router.get('/horarios', verifyToken, ctrl.listarHorarios);
router.post('/horarios', verifyToken, ctrl.crearHorario);
router.delete('/horarios/:id', verifyToken, ctrl.eliminarHorario);

router.get('/reservas', verifyToken, ctrl.listarReservas);
router.post('/reservas', verifyToken, ctrl.crearReserva);
router.patch('/reservas/:id/estado', verifyToken, ctrl.cambiarEstadoReserva);
router.delete('/reservas/:id', verifyToken, ctrl.eliminarReserva);

module.exports = router;

