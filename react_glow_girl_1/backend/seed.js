// ============================================================
// seed.js (Glow Girl)
// ------------------------------------------------------------
// Crea o actualiza las cuentas iniciales en `usuarios` usando
// bcryptjs para coincidir con auth.controller.js.
//
// Se ejecuta con: node seed.js (desde la carpeta backend)
// ============================================================

const bcrypt = require('bcryptjs');
const pool = require('./src/config/db');
require('dotenv').config();

const usuariosIniciales = [
  {
    nombre: 'Aslhy Diaz',
    email: 'aslhydiaz@correo.com',
    password: process.env.SEED_MANAGER_PASSWORD || 'Glow2026',
    rol: 'SALON_MANAGER',
    id_cliente: null,
    id_trab: null,
  },
  {
    nombre: 'Julieth Quevedo',
    email: 'juliethquevedo@correo.com',
    password: process.env.SEED_MANAGER_PASSWORD || 'Glow2026',
    rol: 'SALON_MANAGER',
    id_cliente: null,
    id_trab: null,
  },
];

async function registrarUsuarios() {
  try {
    for (const cuenta of usuariosIniciales) {
      const correoNormalizado = String(cuenta.email).trim().toLowerCase();
      const passwordEncriptada = await bcrypt.hash(cuenta.password, 10);

      const [existentes] = await pool.query(
        'SELECT id FROM usuarios WHERE email = ? LIMIT 1',
        [correoNormalizado]
      );

      if (existentes.length > 0) {
        await pool.query(
          `UPDATE usuarios
           SET nombre = ?, password = ?, rol = ?, estado = 1
           WHERE email = ?`,
          [cuenta.nombre, passwordEncriptada, cuenta.rol, correoNormalizado]
        );
        console.log(`Cuenta actualizada con bcrypt: ${correoNormalizado}`);
      } else {
        await pool.query(
          `INSERT INTO usuarios
           (nombre, email, password, rol, estado, id_cliente, id_trab)
           VALUES (?, ?, ?, ?, 1, ?, ?)`,
          [cuenta.nombre, correoNormalizado, passwordEncriptada, cuenta.rol, cuenta.id_cliente, cuenta.id_trab]
        );
        console.log(`Cuenta creada con bcrypt: ${correoNormalizado}`);
      }
    }

    process.exitCode = 0;
  } catch (error) {
    console.error('Error ejecutando el seed de Glow Girl:', error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

registrarUsuarios();
