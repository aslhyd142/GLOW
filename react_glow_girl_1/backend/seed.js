const pool = require('./src/config/db');

const administradores = [
  { usuario: 'Aslhy_Diaz', correo: 'aslhydiaz@correo.com', password: 'Glow2026' },
  { usuario: 'Julieth_Quevedo', correo: 'juliethquevedo@correo.com', password: 'Glow2026' },
];

async function registrarAdministradores() {
  try {
    for (const administrador of administradores) {
      const [cuentas] = await pool.query(
        'SELECT id_cuenta FROM cuenta_acceso WHERE correo = ? LIMIT 1',
        [administrador.correo]
      );

      if (cuentas.length) {
        console.log(`La cuenta ya existe: ${administrador.correo}`);
        continue;
      }

      await pool.query(
        "CALL sp_registrar_cuenta_glow(?, ?, ?, 'SALON_MANAGER', NULL)",
        [administrador.usuario, administrador.correo, administrador.password]
      );
      console.log(`Cuenta creada: ${administrador.correo}`);
    }
  } catch (error) {
    console.error('Error registrando administradores en cuenta_acceso:', error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

registrarAdministradores();
