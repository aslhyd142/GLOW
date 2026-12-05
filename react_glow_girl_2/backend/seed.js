// ============================================================
// seed.js (Glow Girl)
// ------------------------------------------------------------
// Crea o actualiza las cuentas iniciales de SALON_MANAGER en
// cuenta_acceso encriptando la contraseña con bcryptjs.
//
// Se ejecuta con: node seed.js (desde la carpeta backend)
// ============================================================

const bcrypt = require('bcryptjs');
const pool = require('./src/config/db');
require('dotenv').config();

const administradores = [
  {
    usuario: 'Aslhy_Diaz',
    correo: 'aslhydiaz@correo.com',
    password: process.env.SEED_MANAGER_PASSWORD || 'Glow2026',
    rol: 'SALON_MANAGER',
    id_cliente: null,
  },
  {
    usuario: 'Julieth_Quevedo',
    correo: 'juliethquevedo@correo.com',
    password: process.env.SEED_MANAGER_PASSWORD || 'Glow2026',
    rol: 'SALON_MANAGER',
    id_cliente: null,
  },
];

async function registrarAdministradores() {
  try {
    for (const admin of administradores) {
      const passwordEncriptada = await bcrypt.hash(admin.password, 10);

      const [existentes] = await pool.query(
        'SELECT id_cuenta FROM cuenta_acceso WHERE correo = ? LIMIT 1',
        [admin.correo]
      );

      if (existentes.length > 0) {
        await pool.query(
          `UPDATE cuenta_acceso
           SET usuario_login = ?, password_hash = ?, rol = ?, activo = TRUE, bloqueado = FALSE, intentos_fallidos = 0
           WHERE correo = ?`,
          [admin.usuario, passwordEncriptada, admin.rol, admin.correo]
        );
        console.log(`Cuenta actualizada con bcrypt: ${admin.correo}`);
      } else {
        await pool.query(
          `INSERT INTO cuenta_acceso
           (id_cliente, usuario_login, correo, password_hash, salt, rol, activo, bloqueado, intentos_fallidos)
           VALUES (?, ?, ?, ?, ?, ?, TRUE, FALSE, 0)`,
          [admin.id_cliente, admin.usuario, admin.correo, passwordEncriptada, 'bcrypt', admin.rol]
        );
        console.log(`Cuenta creada con bcrypt: ${admin.correo}`);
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

registrarAdministradores();
