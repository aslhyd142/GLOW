// ============================================================
// seed.js (Glow Girl)
// ------------------------------------------------------------
// Crea o actualiza las cuentas iniciales en `usuarios` usando
// los procedimientos almacenados de seguridad (SHA2 + SALT).
//
// Se ejecuta con: node seed.js (desde la carpeta backend)
// ============================================================

const pool = require('./src/config/db');
require('dotenv').config();

const passwordInicial = process.env.SEED_MANAGER_PASSWORD || 'Glow2026';

const usuariosIniciales = [
  {
    nombre_usuario: 'Aslhy_Diaz',
    email: 'aslhydiaz@correo.com',
    password: 'Glow2026',
    rol: 'SALON_MANAGER',
    id_cliente: null,
    id_trab: null,
  },
  {
    nombre_usuario: 'Julieth_Quevedo',
    email: 'juliethquevedo@correo.com',
    password: 'Glow2026',
    rol: 'SALON_MANAGER',
    id_cliente: null,
    id_trab: null,
  },
];

async function registrarUsuarios() {
  try {
    for (const cuenta of usuariosIniciales) {
      const correoNormalizado = String(cuenta.email).trim().toLowerCase();

      const [existentes] = await pool.query(
        'SELECT id_usuario FROM usuarios WHERE LOWER(email) = ? OR nombre_usuario = ? LIMIT 1',
        [correoNormalizado, cuenta.nombre_usuario]
      );

      if (existentes.length > 0) {
        await pool.query(
          `UPDATE usuarios
           SET nombre_usuario = ?, email = ?, rol = ?, activo = 1,
               bloqueado = 0, intentos_fallidos = 0
           WHERE id_usuario = ?`,
          [cuenta.nombre_usuario, correoNormalizado, cuenta.rol, existentes[0].id_usuario]
        );
        console.log(`Cuenta actualizada: ${correoNormalizado}`);
      } else {
        await pool.query('CALL sp_registrar_usuario(?, ?, ?, ?, ?)', [
          cuenta.nombre_usuario,
          correoNormalizado,
          cuenta.password,
          cuenta.rol,
          cuenta.id_cliente,
        ]);
        console.log(`Cuenta creada con sp_registrar_usuario: ${correoNormalizado}`);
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
