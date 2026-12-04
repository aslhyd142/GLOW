/**
 * Aqui vive la logica de negocio del login recibir email
 * y contraseña, buscar el usuario en mysql, comparar la contraseña
 * encriptada y devolver un token JWT si todo es correcto
 * las rutas (auth.routes.js)solo dicen cuando llegue tal data
 * peticion, llama a esta funcion la logica en si va aca (CRUD)
 */

//Libreria para crear (firmar) tokens JWT se sesion
const jwt = require('jsonwebtoken');
//pool para conexiones mysql condigurado en config/db.js
const pool = require('../config/db');
//Carga las variables de .env (JWT_SECRET, JWT_EXPIRES_IN )
require('dotenv').config();

// post /api/auth/login
//Recibe {email, password} y devuelve {token, usuario}si son correctos
async function login(req, res) {
  try {
    //Extraemos el email y password de cuerpo (body) de la peticion,
    // que express.json() ya convirtio de JSON a objeto de javascript
    const { email, password } = req.body;

    // 1 validacion basica que no llegue al formulario vacio
    if (!email || !password) {
      return res.status(400).json({mensaje: 'El correo y la contraseña son obligatorias'});
    }

    const [cuentas] = await pool.query(
      `SELECT id_cuenta, id_cliente, id_trab, usuario_login, correo, rol, activo
       FROM cuenta_acceso
       WHERE usuario_login = ? OR correo = ?
       LIMIT 1`,
      [String(email).trim(), String(email).trim()]
    );

    if (cuentas.length === 0) {
      return res.status(401).json({mensaje: 'Correo o contraseña incorrectos'});
    }

    const cuenta = cuentas[0];
    if (!cuenta.activo) {
      return res.status(403).json({
        mensaje: 'Este usuario esta desactivado. contacte al administrador '
      });
    }

    const conexion = await pool.getConnection();
    let mensajeLogin;

    try {
      await conexion.query('CALL sp_login_glow(?, ?, @res_login)', [cuenta.usuario_login, password]);
      const [resultado] = await conexion.query('SELECT @res_login AS resultado');
      mensajeLogin = resultado[0]?.resultado;
    } finally {
      conexion.release();
    }

    if (mensajeLogin !== 'Acceso concedido') {
      const estado = mensajeLogin === 'Cuenta bloqueada. Contacte al administrador' ? 403 : 401;
      return res.status(estado).json({mensaje: mensajeLogin});
    }

    const token = jwt.sign(
      {
        id: cuenta.id_cuenta,
        id_cliente: cuenta.id_cliente,
        id_trab: cuenta.id_trab,
        email: cuenta.correo,
        rol: cuenta.rol,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h'}
    );

    return res.json({
      token,
      usuario: {
        nombre: cuenta.usuario_login,
        email: cuenta.correo,
        rol: cuenta.rol,
        id_cliente: cuenta.id_cliente,
        id_trab: cuenta.id_trab,
      },
    });

  } catch (error){
    // cualquier error inesperado (por ejemplo el mysql este apagado)
    // cae aqui en vez de tumbar el servidor
    console.error('error en login:',error);
    return res.status(500).json({mensaje:'error del servidor al iniciar sesion'});
  }
}

async function register(req, res) {
  const nombres = String(req.body?.nombres || '').trim();
  const apellidos = String(req.body?.apellidos || '').trim();
  const documento = String(req.body?.documento || '').trim();
  const telefono = String(req.body?.telefono || '').trim();
  const tipoDocumento = String(req.body?.tipoDocumento || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!nombres || !apellidos || !documento || !telefono || !tipoDocumento || !email || !password) {
    return res.status(400).json({ mensaje: 'Completa todos los datos obligatorios del cliente.' });
  }
  if (
    nombres.length > 150 ||
    apellidos.length > 50 ||
    documento.length > 20 ||
    telefono.length > 11 ||
    email.length > 150 ||
    !['CC', 'CE', 'TI', 'Pasaporte'].includes(tipoDocumento) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return res.status(400).json({ mensaje: 'Revisa los datos del cliente y el formato del correo electrónico.' });
  }
  if (
    password.length < 8 ||
    Buffer.byteLength(password, 'utf8') > 100 ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password)
  ) {
    return res.status(400).json({
      mensaje: 'La contraseña debe tener mínimo 8 caracteres, una mayúscula y un número.',
    });
  }

  let conexion;
  try {
    conexion = await pool.getConnection();
    await conexion.beginTransaction();

    const [clientes] = await conexion.query(
      'SELECT id_cliente FROM cliente WHERE correo = ? LIMIT 1',
      [email]
    );
    if (clientes.length) {
      await conexion.rollback();
      return res.status(409).json({ mensaje: 'Ya existe un cliente registrado con ese correo electrónico.' });
    }

    const [resultado] = await conexion.query(
      `INSERT INTO cliente (nom_clien, ape_clie, numdoc, tlf, correo, tipodoc)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nombres, apellidos, documento, telefono, email, tipoDocumento]
    );
    const usuarioLogin = `cliente_${resultado.insertId}`;
    await conexion.query(
      "CALL sp_registrar_cuenta_glow(?, ?, ?, 'CLIENTE', ?)",
      [usuarioLogin, email, password, resultado.insertId]
    );
    await conexion.commit();
    return res.status(201).json({ mensaje: 'Cuenta de cliente creada.' });
  } catch (error) {
    if (conexion) {
      try {
        await conexion.rollback();
      } catch (rollbackError) {
        console.error('Error al revertir el registro de cliente:', rollbackError);
      }
    }
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese correo electrónico.' });
    }
    if (error.sqlState === '45000') {
      return res.status(400).json({ mensaje: error.sqlMessage });
    }
    console.error('Error al registrar cuenta de cliente:', error);
    return res.status(500).json({ mensaje: 'No se pudo crear la cuenta en la base de datos.' });
  } finally {
    if (conexion) conexion.release();
  }
}

// GET /api/auth/perfil
// Ruta protegida de ejemplo solo responde a personas si el middleware
// verificartoken confirmo que el token es valido
async function perfil(req,res){
  // Req.usuario fue puesto por el middleware verificar token
  return res.json({usuario: req.usuario})
}

//Exportamos ambas funciones para
//authroutes.js pueda conectarlas
//con las urls correspondientes
module.exports = { login, perfil, register };


