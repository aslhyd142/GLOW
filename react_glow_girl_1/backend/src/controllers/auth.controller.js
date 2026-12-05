const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
require('dotenv').config();

function normalizarTipoDocumento(tipo) {
  const valor = String(tipo || 'CC').trim().toUpperCase();
  if (valor === 'PASAPORTE' || valor === 'PASS') return 'PASS';
  if (['CC', 'TI', 'CE'].includes(valor)) return valor;
  return 'CC';
}

function cumplePoliticaPassword(password) {
  return (
    typeof password === 'string' &&
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password)
  );
}

// ============================================================
// 1. AUTENTICACION Y PERFIL (LOGIN, REGISTRO, PERFIL)
// ============================================================

// POST /api/auth/login
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ mensaje: 'El correo y la contraseña son obligatorios' });
    }

    const identificador = String(email).trim();

    const [filas] = await pool.query(
      `SELECT id_usuario, nombre_usuario, email, password_hash, salt, rol,
              activo, bloqueado, intentos_fallidos, id_cliente, id_trab
       FROM usuarios
       WHERE LOWER(email) = LOWER(?) OR nombre_usuario = ?
       LIMIT 1`,
      [identificador, identificador]
    );

    if (filas.length === 0) {
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
    }

    const usuario = filas[0];

    if (!usuario.activo) {
      return res.status(403).json({
        mensaje: 'Este usuario está desactivado. Contacte al administrador',
      });
    }

    if (usuario.bloqueado) {
      return res.status(403).json({
        mensaje: 'Usuario bloqueado. Contacte al administrador',
      });
    }

    const esBcrypt =
      typeof usuario.password_hash === 'string' &&
      (usuario.password_hash.startsWith('$2a$') || usuario.password_hash.startsWith('$2b$'));

    if (esBcrypt) {
      const passwordCorrecta = await bcrypt.compare(password, usuario.password_hash);
      if (!passwordCorrecta) {
        const nuevosIntentos = Number(usuario.intentos_fallidos || 0) + 1;
        const bloquear = nuevosIntentos >= 3 ? 1 : 0;
        await pool.query(
          'UPDATE usuarios SET intentos_fallidos = ?, bloqueado = ? WHERE id_usuario = ?',
          [nuevosIntentos, bloquear, usuario.id_usuario]
        );
        return res.status(401).json({
          mensaje: bloquear
            ? 'Usuario bloqueado. Contacte al administrador'
            : 'Correo o contraseña incorrectos',
        });
      }

      await pool.query(
        'UPDATE usuarios SET intentos_fallidos = 0, ultimo_acceso = NOW() WHERE id_usuario = ?',
        [usuario.id_usuario]
      );
    } else {
      await pool.query('CALL sp_login(?, ?, @resultado)', [usuario.nombre_usuario, password]);
      const [[{ resultado }]] = await pool.query('SELECT @resultado AS resultado');

      if (resultado !== 'Acceso concedido') {
        return res.status(401).json({
          mensaje: resultado || 'Correo o contraseña incorrectos',
        });
      }
    }

    const token = jwt.sign(
      {
        id: usuario.id_usuario,
        nombre: usuario.nombre_usuario,
        email: usuario.email,
        rol: usuario.rol,
        id_cliente: usuario.id_cliente,
        id_trab: usuario.id_trab,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    return res.json({
      token,
      usuario: {
        id: usuario.id_usuario,
        nombre: usuario.nombre_usuario,
        email: usuario.email,
        rol: usuario.rol,
        id_cliente: usuario.id_cliente,
        id_trab: usuario.id_trab,
      },
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({ mensaje: 'Error del servidor al iniciar sesión' });
  }
}

// POST /api/auth/register (Registro público de Cliente)
async function register(req, res) {
  try {
    const { nombre, nombres, apellidos, documento, telefono, tipoDocumento, email, password } = req.body;
    const nombreBase = nombre || nombres;

    if (!nombreBase || !email || !password) {
      return res.status(400).json({ mensaje: 'Nombre, correo y contraseña son obligatorios' });
    }

    if (!cumplePoliticaPassword(password)) {
      return res.status(400).json({
        mensaje: 'La contraseña debe tener minimo 8 caracteres, una mayuscula y un numero',
      });
    }

    const correoLimpio = String(email).trim().toLowerCase();
    const [existe] = await pool.query(
      'SELECT id_usuario FROM usuarios WHERE LOWER(email) = ? LIMIT 1',
      [correoLimpio]
    );
    if (existe.length > 0) {
      return res.status(409).json({ mensaje: 'Este correo ya está registrado' });
    }

    let idCliente = null;
    if (documento && telefono) {
      const [resCliente] = await pool.query(
        'INSERT INTO Cliente (nom_clien, ape_clie, numdoc, tlf, correo, tipodoc) VALUES (?, ?, ?, ?, ?, ?)',
        [
          String(nombreBase).trim(),
          String(apellidos || '').trim(),
          String(documento).trim(),
          String(telefono).trim(),
          correoLimpio,
          normalizarTipoDocumento(tipoDocumento),
        ]
      );
      idCliente = resCliente.insertId;
    }

    const baseUsuario = `${String(nombreBase).trim()}_${String(apellidos || '').trim()}`
      .replace(/[^a-zA-Z0-9._]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 35) || 'cliente';
    const nombreUsuario = `${baseUsuario}_${crypto.randomInt(100, 999)}`;

    await pool.query('CALL sp_registrar_usuario(?, ?, ?, ?, ?)', [
      nombreUsuario,
      correoLimpio,
      password,
      'CLIENTE',
      idCliente,
    ]);

    return res.status(201).json({ mensaje: 'Cuenta creada exitosamente' });
  } catch (error) {
    console.error('Error en register:', error);
    return res.status(error.sqlState === '45000' ? 400 : 500).json({
      mensaje: error.sqlMessage || 'Error al registrar usuario',
    });
  }
}

// GET /api/auth/perfil
async function perfil(req, res) {
  return res.json({ usuario: req.usuario });
}

// ============================================================
// 2. GESTION DE USUARIOS (CRUD + ACTIVAR/DESACTIVAR)
// ============================================================

async function listarUsuarios(req, res) {
  try {
    const [filas] = await pool.query(
      `SELECT id_usuario AS id, nombre_usuario AS nombre, email, rol,
              activo, bloqueado, intentos_fallidos, ultimo_acceso, id_cliente, id_trab
       FROM usuarios
       ORDER BY id_usuario DESC`
    );
    return res.json(filas);
  } catch (error) {
    console.error('Error al listar usuarios:', error);
    return res.status(500).json({ mensaje: 'Error al obtener usuarios' });
  }
}

async function crearUsuario(req, res) {
  try {
    const { nombre, email, password, rol, id_cliente, id_trab } = req.body;
    if (!nombre || !email || !password || !rol) {
      return res.status(400).json({ mensaje: 'Todos los campos son obligatorios' });
    }

    if (!cumplePoliticaPassword(password)) {
      return res.status(400).json({
        mensaje: 'La contraseña debe tener minimo 8 caracteres, una mayuscula y un numero',
      });
    }

    await pool.query('CALL sp_registrar_usuario(?, ?, ?, ?, ?)', [
      String(nombre).trim(),
      String(email).trim().toLowerCase(),
      password,
      rol,
      id_cliente || null,
    ]);

    if (id_trab) {
      await pool.query('UPDATE usuarios SET id_trab = ? WHERE nombre_usuario = ?', [
        id_trab,
        String(nombre).trim(),
      ]);
    }

    return res.status(201).json({ mensaje: 'Usuario creado correctamente' });
  } catch (error) {
    console.error('Error al crear usuario:', error);
    return res.status(400).json({ mensaje: error.sqlMessage || 'No se pudo crear el usuario' });
  }
}

async function actualizarUsuario(req, res) {
  try {
    const { id } = req.params;
    const { nombre, email, rol, activo, estado, bloqueado, password } = req.body;
    const activoFinal = activo !== undefined ? Number(Boolean(activo)) : estado !== undefined ? Number(Boolean(estado)) : 1;
    const bloqueadoFinal = bloqueado !== undefined ? Number(Boolean(bloqueado)) : 0;

    if (password && password.trim() !== '') {
      if (!cumplePoliticaPassword(password)) {
        return res.status(400).json({
          mensaje: 'La contraseña debe tener minimo 8 caracteres, una mayuscula y un numero',
        });
      }
      const nuevoSalt = crypto.randomBytes(16).toString('hex');
      const nuevoHash = crypto
        .createHash('sha256')
        .update(`${nuevoSalt}${password}`)
        .digest('hex');

      await pool.query(
        `UPDATE usuarios
         SET nombre_usuario = ?, email = ?, rol = ?, activo = ?, bloqueado = ?,
             intentos_fallidos = 0, salt = ?, password_hash = ?
         WHERE id_usuario = ?`,
        [
          nombre,
          String(email).trim().toLowerCase(),
          rol,
          activoFinal,
          bloqueadoFinal,
          nuevoSalt,
          nuevoHash,
          id,
        ]
      );
    } else {
      await pool.query(
        `UPDATE usuarios
         SET nombre_usuario = ?, email = ?, rol = ?, activo = ?, bloqueado = ?,
             intentos_fallidos = CASE WHEN ? = 0 THEN 0 ELSE intentos_fallidos END
         WHERE id_usuario = ?`,
        [nombre, String(email).trim().toLowerCase(), rol, activoFinal, bloqueadoFinal, bloqueadoFinal, id]
      );
    }

    return res.json({ mensaje: 'Usuario actualizado' });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    return res.status(400).json({ mensaje: error.sqlMessage || 'No se pudo actualizar el usuario' });
  }
}

async function cambiarEstadoUsuario(req, res) {
  try {
    const { id } = req.params;
    const valor = req.body.activo !== undefined ? req.body.activo : req.body.estado;
    const activoFinal = Number(Boolean(valor));
    await pool.query('UPDATE usuarios SET activo = ? WHERE id_usuario = ?', [activoFinal, id]);
    return res.json({ mensaje: activoFinal === 1 ? 'Usuario activado' : 'Usuario desactivado' });
  } catch (error) {
    console.error('Error al cambiar estado de usuario:', error);
    return res.status(500).json({ mensaje: 'Error al cambiar estado' });
  }
}

async function eliminarUsuario(req, res) {
  try {
    await pool.query('DELETE FROM usuarios WHERE id_usuario = ?', [req.params.id]);
    return res.json({ mensaje: 'Usuario eliminado' });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    return res.status(409).json({ mensaje: 'No se puede eliminar el usuario' });
  }
}

// ============================================================
// 3. RESUMEN DASHBOARD GLOW GIRL
// ============================================================

async function resumenDashboard(req, res) {
  try {
    const [[{ total: sedes }]] = await pool.query('SELECT COUNT(*) AS total FROM Sede');
    const [[{ total: categorias }]] = await pool.query('SELECT COUNT(*) AS total FROM Categoria');
    const [[{ total: servicios }]] = await pool.query('SELECT COUNT(*) AS total FROM Servicio');
    const [[{ total: especialistas }]] = await pool.query('SELECT COUNT(*) AS total FROM Trabajador');
    const [[{ total: clientes }]] = await pool.query('SELECT COUNT(*) AS total FROM Cliente');
    const [[{ total: reservas }]] = await pool.query('SELECT COUNT(*) AS total FROM Reserva');

    return res.json({ sedes, categorias, servicios, especialistas, clientes, reservas });
  } catch (error) {
    console.error('Error en resumenDashboard:', error);
    return res.status(500).json({ mensaje: 'Error al cargar indicadores' });
  }
}

// ============================================================
// 4. CATEGORIAS (CRUD)
// ============================================================

async function listarCategorias(req, res) {
  try {
    const [filas] = await pool.query('SELECT id_categ AS id, categoria FROM Categoria ORDER BY id_categ ASC');
    return res.json(filas);
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al listar categorías' });
  }
}

async function crearCategoria(req, res) {
  try {
    const { categoria } = req.body;
    if (!categoria) return res.status(400).json({ mensaje: 'El nombre de la categoría es obligatorio' });
    await pool.query('INSERT INTO Categoria (categoria) VALUES (?)', [categoria.trim()]);
    return res.status(201).json({ mensaje: 'Categoría creada' });
  } catch (error) {
    return res.status(400).json({ mensaje: 'No se pudo crear la categoría' });
  }
}

async function actualizarCategoria(req, res) {
  try {
    const { categoria } = req.body;
    await pool.query('UPDATE Categoria SET categoria = ? WHERE id_categ = ?', [categoria.trim(), req.params.id]);
    return res.json({ mensaje: 'Categoría actualizada' });
  } catch (error) {
    return res.status(400).json({ mensaje: 'No se pudo actualizar la categoría' });
  }
}

async function eliminarCategoria(req, res) {
  try {
    await pool.query('DELETE FROM Categoria WHERE id_categ = ?', [req.params.id]);
    return res.json({ mensaje: 'Categoría eliminada' });
  } catch (error) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: tiene servicios asociados' });
  }
}

// ============================================================
// 5. SERVICIOS (CRUD)
// ============================================================

async function listarServicios(req, res) {
  try {
    const [filas] = await pool.query(
      `SELECT s.id_servicio AS id, s.servicio, s.precio_ser, s.durac_ser, s.id_categ, c.categoria
       FROM Servicio s
       JOIN Categoria c ON s.id_categ = c.id_categ
       ORDER BY s.id_servicio DESC`
    );
    return res.json(filas);
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al listar servicios' });
  }
}

async function crearServicio(req, res) {
  try {
    const { servicio, precio_ser, durac_ser, id_categ } = req.body;
    if (!servicio || !precio_ser || !durac_ser || !id_categ) {
      return res.status(400).json({ mensaje: 'Todos los campos del servicio son obligatorios' });
    }
    await pool.query(
      'INSERT INTO Servicio (servicio, precio_ser, durac_ser, id_categ) VALUES (?, ?, ?, ?)',
      [servicio.trim(), precio_ser, durac_ser, id_categ]
    );
    return res.status(201).json({ mensaje: 'Servicio creado' });
  } catch (error) {
    return res.status(400).json({ mensaje: 'No se pudo crear el servicio' });
  }
}

async function actualizarServicio(req, res) {
  try {
    const { servicio, precio_ser, durac_ser, id_categ } = req.body;
    await pool.query(
      'UPDATE Servicio SET servicio = ?, precio_ser = ?, durac_ser = ?, id_categ = ? WHERE id_servicio = ?',
      [servicio.trim(), precio_ser, durac_ser, id_categ, req.params.id]
    );
    return res.json({ mensaje: 'Servicio actualizado' });
  } catch (error) {
    return res.status(400).json({ mensaje: 'No se pudo actualizar el servicio' });
  }
}

async function eliminarServicio(req, res) {
  try {
    await pool.query('DELETE FROM Servicio WHERE id_servicio = ?', [req.params.id]);
    return res.json({ mensaje: 'Servicio eliminado' });
  } catch (error) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: el servicio está en reservas o especialistas' });
  }
}

// ============================================================
// 6. SEDES Y ESPECIALISTAS (CRUD + ACTIVAR/DESACTIVAR)
// ============================================================

async function listarSedes(req, res) {
  try {
    const [filas] = await pool.query(
      `SELECT s.id_sede AS id, s.id_peluqueria, p.nombre AS peluqueria, s.nombre_sede,
              s.direccion, s.ciudad, s.hora_apertura, s.hora_cierre, s.estado
       FROM Sede s
       JOIN Peluqueria p ON s.id_peluqueria = p.id_peluqueria
       ORDER BY s.id_sede DESC`
    );
    return res.json(filas);
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al listar sedes' });
  }
}

async function crearSede(req, res) {
  try {
    const { id_peluqueria, nombre_sede, direccion, ciudad, hora_apertura, hora_cierre } = req.body;
    await pool.query(
      'INSERT INTO Sede (id_peluqueria, nombre_sede, direccion, ciudad, hora_apertura, hora_cierre, estado) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id_peluqueria || 1, nombre_sede, direccion, ciudad, hora_apertura || '08:00:00', hora_cierre || '19:00:00', 'Activa']
    );
    return res.status(201).json({ mensaje: 'Sede creada' });
  } catch (error) {
    return res.status(400).json({ mensaje: 'Error al crear sede' });
  }
}

async function actualizarSede(req, res) {
  try {
    const { nombre_sede, direccion, ciudad, hora_apertura, hora_cierre, estado } = req.body;
    await pool.query(
      'UPDATE Sede SET nombre_sede = ?, direccion = ?, ciudad = ?, hora_apertura = ?, hora_cierre = ?, estado = ? WHERE id_sede = ?',
      [nombre_sede, direccion, ciudad, hora_apertura, hora_cierre, estado, req.params.id]
    );
    return res.json({ mensaje: 'Sede actualizada' });
  } catch (error) {
    return res.status(400).json({ mensaje: 'Error al actualizar sede' });
  }
}

async function cambiarEstadoSede(req, res) {
  try {
    const { estado } = req.body; // 'Activa' o 'Inactiva'
    await pool.query('UPDATE Sede SET estado = ? WHERE id_sede = ?', [estado, req.params.id]);
    return res.json({ mensaje: `Sede ${estado}` });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al cambiar estado de sede' });
  }
}

async function eliminarSede(req, res) {
  try {
    await pool.query('DELETE FROM Sede WHERE id_sede = ?', [req.params.id]);
    return res.json({ mensaje: 'Sede eliminada' });
  } catch (error) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: tiene especialistas o reservas asociadas' });
  }
}

async function listarEspecialistas(req, res) {
  try {
    const [filas] = await pool.query(
      `SELECT t.id_trab AS id, t.nom_tra, t.ape_trab, t.estado, t.id_sede, s.nombre_sede
       FROM Trabajador t
       JOIN Sede s ON t.id_sede = s.id_sede
       ORDER BY t.id_trab DESC`
    );
    return res.json(filas);
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al listar especialistas' });
  }
}

async function crearEspecialista(req, res) {
  try {
    const { nom_tra, ape_trab, id_sede } = req.body;
    await pool.query(
      'INSERT INTO Trabajador (nom_tra, ape_trab, estado, id_sede) VALUES (?, ?, ?, ?)',
      [nom_tra, ape_trab, 'Activo', id_sede]
    );
    return res.status(201).json({ mensaje: 'Especialista creado' });
  } catch (error) {
    return res.status(400).json({ mensaje: 'Error al crear especialista' });
  }
}

async function actualizarEspecialista(req, res) {
  try {
    const { nom_tra, ape_trab, estado, id_sede } = req.body;
    await pool.query(
      'UPDATE Trabajador SET nom_tra = ?, ape_trab = ?, estado = ?, id_sede = ? WHERE id_trab = ?',
      [nom_tra, ape_trab, estado, id_sede, req.params.id]
    );
    return res.json({ mensaje: 'Especialista actualizado' });
  } catch (error) {
    return res.status(400).json({ mensaje: 'Error al actualizar especialista' });
  }
}

async function cambiarEstadoEspecialista(req, res) {
  try {
    const { estado } = req.body; // 'Activo' o 'Inactivo'
    await pool.query('UPDATE Trabajador SET estado = ? WHERE id_trab = ?', [estado, req.params.id]);
    return res.json({ mensaje: `Especialista ${estado}` });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al cambiar estado del especialista' });
  }
}

async function eliminarEspecialista(req, res) {
  try {
    await pool.query('DELETE FROM Trabajador WHERE id_trab = ?', [req.params.id]);
    return res.json({ mensaje: 'Especialista eliminado' });
  } catch (error) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: tiene citas asignadas' });
  }
}

// ============================================================
// 7. HORARIOS Y RESERVAS (CRUD + CAMBIO DE ESTADO)
// ============================================================

async function listarHorarios(req, res) {
  try {
    const [filas] = await pool.query(
      'SELECT id_hor AS id, fecha, hora_ini, hora_fin, estado FROM Horario ORDER BY fecha DESC, hora_ini ASC'
    );
    return res.json(filas);
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al listar horarios' });
  }
}

async function crearHorario(req, res) {
  try {
    const { fecha, hora_ini, hora_fin } = req.body;
    await pool.query(
      'INSERT INTO Horario (fecha, hora_ini, hora_fin, estado) VALUES (?, ?, ?, ?)',
      [fecha, hora_ini, hora_fin, 'Disponible']
    );
    return res.status(201).json({ mensaje: 'Horario creado' });
  } catch (error) {
    return res.status(400).json({ mensaje: 'Error al crear horario' });
  }
}

async function eliminarHorario(req, res) {
  try {
    await pool.query('DELETE FROM Horario WHERE id_hor = ?', [req.params.id]);
    return res.json({ mensaje: 'Horario eliminado' });
  } catch (error) {
    return res.status(409).json({ mensaje: 'No se puede eliminar: horario ocupado en una reserva' });
  }
}

async function listarReservas(req, res) {
  try {
    const { rol, id_cliente, id_trab } = req.usuario;
    let sql = `
      SELECT r.id_reserva AS id, r.fecha, r.Valor_total, r.estado,
             CONCAT(c.nom_clien, ' ', c.ape_clie) AS cliente,
             se.nombre_sede AS sede, s.servicio,
             CONCAT(t.nom_tra, ' ', t.ape_trab) AS especialista,
             h.hora_ini, h.hora_fin
      FROM Reserva r
      JOIN Cliente c ON r.id_cliente = c.id_cliente
      JOIN Sede se ON r.id_sede = se.id_sede
      LEFT JOIN Reserva_Servicio rs ON r.id_reserva = rs.id_reserva
      LEFT JOIN Servicio s ON rs.id_servicio = s.id_servicio
      LEFT JOIN Trabajador t ON rs.id_trab = t.id_trab
      LEFT JOIN Horario h ON rs.id_hor = h.id_hor
    `;
    const params = [];

    if (rol === 'CLIENTE' && id_cliente) {
      sql += ' WHERE r.id_cliente = ?';
      params.push(id_cliente);
    } else if (rol === 'ESPECIALISTA' && id_trab) {
      sql += ' WHERE rs.id_trab = ?';
      params.push(id_trab);
    }

    sql += ' ORDER BY r.fecha DESC, r.id_reserva DESC';
    const [filas] = await pool.query(sql, params);
    return res.json(filas);
  } catch (error) {
    console.error('Error al listar reservas:', error);
    return res.status(500).json({ mensaje: 'Error al listar reservas' });
  }
}

async function crearReserva(req, res) {
  const conexion = await pool.getConnection();
  try {
    const id_cliente = req.body.id_cliente || req.usuario.id_cliente;
    const { id_servicio, id_trab, id_hor } = req.body;

    if (!id_cliente || !id_servicio || !id_trab || !id_hor) {
      return res.status(400).json({ mensaje: 'Cliente, servicio, especialista y horario son obligatorios' });
    }

    await conexion.beginTransaction();

    const [[servicio]] = await conexion.query('SELECT precio_ser FROM Servicio WHERE id_servicio = ?', [id_servicio]);
    const [[trabajador]] = await conexion.query('SELECT id_sede FROM Trabajador WHERE id_trab = ?', [id_trab]);
    const [[horario]] = await conexion.query('SELECT fecha, estado FROM Horario WHERE id_hor = ?', [id_hor]);

    if (!servicio || !trabajador || !horario || horario.estado !== 'Disponible') {
      await conexion.rollback();
      return res.status(400).json({ mensaje: 'Servicio, especialista o horario no disponible' });
    }

    const [resReserva] = await conexion.query(
      'INSERT INTO Reserva (id_cliente, id_sede, Valor_total, fecha, estado) VALUES (?, ?, ?, ?, ?)',
      [id_cliente, trabajador.id_sede, servicio.precio_ser, horario.fecha, 'Pendiente']
    );

    await conexion.query(
      'INSERT INTO Reserva_Servicio (id_servicio, id_trab, id_reserva, id_hor, valor_servicio) VALUES (?, ?, ?, ?, ?)',
      [id_servicio, id_trab, resReserva.insertId, id_hor, servicio.precio_ser]
    );

    await conexion.query("UPDATE Horario SET estado = 'Ocupado' WHERE id_hor = ?", [id_hor]);

    await conexion.commit();
    return res.status(201).json({ mensaje: 'Reserva agendada correctamente' });
  } catch (error) {
    await conexion.rollback();
    console.error('Error al crear reserva:', error);
    return res.status(500).json({ mensaje: 'Error al agendar reserva' });
  } finally {
    conexion.release();
  }
}

async function cambiarEstadoReserva(req, res) {
  try {
    const { estado } = req.body; // 'Pendiente', 'Confirmada', 'Finalizada', 'Cancelada'
    await pool.query('UPDATE Reserva SET estado = ? WHERE id_reserva = ?', [estado, req.params.id]);
    return res.json({ mensaje: `Reserva actualizada a ${estado}` });
  } catch (error) {
    return res.status(500).json({ mensaje: 'Error al actualizar estado de reserva' });
  }
}

async function eliminarReserva(req, res) {
  const conexion = await pool.getConnection();
  try {
    const { id } = req.params;
    await conexion.beginTransaction();

    const [detalles] = await conexion.query('SELECT id_hor FROM Reserva_Servicio WHERE id_reserva = ?', [id]);
    await conexion.query('DELETE FROM Reserva_Servicio WHERE id_reserva = ?', [id]);
    await conexion.query('DELETE FROM Reserva WHERE id_reserva = ?', [id]);

    for (const d of detalles) {
      await conexion.query("UPDATE Horario SET estado = 'Disponible' WHERE id_hor = ?", [d.id_hor]);
    }

    await conexion.commit();
    return res.json({ mensaje: 'Reserva eliminada' });
  } catch (error) {
    await conexion.rollback();
    return res.status(500).json({ mensaje: 'Error al eliminar reserva' });
  } finally {
    conexion.release();
  }
}

module.exports = {
  login,
  register,
  perfil,
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  cambiarEstadoUsuario,
  eliminarUsuario,
  resumenDashboard,
  listarCategorias,
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria,
  listarServicios,
  crearServicio,
  actualizarServicio,
  eliminarServicio,
  listarSedes,
  crearSede,
  actualizarSede,
  cambiarEstadoSede,
  eliminarSede,
  listarEspecialistas,
  crearEspecialista,
  actualizarEspecialista,
  cambiarEstadoEspecialista,
  eliminarEspecialista,
  listarHorarios,
  crearHorario,
  eliminarHorario,
  listarReservas,
  crearReserva,
  cambiarEstadoReserva,
  eliminarReserva,
};



