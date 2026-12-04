const pool = require('../config/db');

function getClientId(req, res) {
  const idCliente = Number(req.usuario.id_cliente);
  if (!Number.isInteger(idCliente) || idCliente <= 0) {
    res.status(403).json({ mensaje: 'La cuenta no está vinculada a un perfil de cliente.' });
    return null;
  }
  return idCliente;
}

function getDatabaseError(error, res) {
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ mensaje: 'Ya existe un cliente con esos datos de contacto o documento.' });
  }
  if (['ER_NO_REFERENCED_ROW_2', 'ER_ROW_IS_REFERENCED_2'].includes(error.code)) {
    return res.status(409).json({ mensaje: 'No se puede completar la operación porque hay registros relacionados.' });
  }
  console.error('Error en operaciones de cliente:', error);
  return res.status(500).json({ mensaje: 'No se pudo completar la operación en la base de datos.' });
}

async function getDashboard(req, res) {
  const idCliente = getClientId(req, res);
  if (!idCliente) return;

  try {
    const [clientes] = await pool.query(
      `SELECT id_cliente AS id, nom_clien AS nombres, ape_clie AS apellidos,
        numdoc AS documento, tlf AS telefono, correo, tipodoc AS tipoDocumento
       FROM cliente WHERE id_cliente = ? LIMIT 1`,
      [idCliente]
    );
    if (!clientes.length) {
      return res.status(404).json({ mensaje: 'No se encontró el perfil de cliente asociado a esta cuenta.' });
    }

    const [reservas] = await pool.query(
      `SELECT r.id_reserva AS id, rs.id_reserva_servicio AS detalleId,
        r.fecha, h.hora_ini AS horaInicio, h.hora_fin AS horaFin,
        r.Valor_total AS total, r.estado, se.nombre_sede AS sede, se.ciudad,
        p.nombre AS peluqueria, s.servicio,
        rs.valor_servicio AS valorServicio, rs.id_servicio, rs.id_trab, rs.id_hor,
        CONCAT(t.nom_tra, ' ', t.ape_trab) AS especialista,
        CASE
          WHEN r.fecha >= CURRENT_DATE
            AND LOWER(r.estado) NOT IN ('cancelada', 'cancelado', 'finalizada', 'finalizado')
          THEN 1 ELSE 0
        END AS esProxima,
        CASE
          WHEN LOWER(r.estado) IN ('finalizada', 'finalizado') THEN 1 ELSE 0
        END AS realizada
       FROM reserva r
       JOIN sede se ON se.id_sede = r.id_sede
       JOIN peluqueria p ON p.id_peluqueria = se.id_peluqueria
       LEFT JOIN reserva_servicio rs ON rs.id_reserva = r.id_reserva
       LEFT JOIN servicio s ON s.id_servicio = rs.id_servicio
       LEFT JOIN trabajador t ON t.id_trab = rs.id_trab
       LEFT JOIN horario h ON h.id_hor = rs.id_hor
       WHERE r.id_cliente = ?
       ORDER BY r.fecha DESC, h.hora_ini DESC`,
      [idCliente]
    );

    return res.json({ cliente: clientes[0], reservas });
  } catch (error) {
    return getDatabaseError(error, res);
  }
}

async function getServices(req, res) {
  try {
    const [services] = await pool.query(
      `SELECT s.id_servicio AS id, s.servicio AS nombre, s.precio_ser AS precio,
        s.durac_ser AS duracion, c.id_categ, c.categoria
       FROM servicio s
       JOIN categoria c ON c.id_categ = s.id_categ
       ORDER BY c.categoria, s.servicio`
    );
    return res.json(services);
  } catch (error) {
    return getDatabaseError(error, res);
  }
}

async function getBookingOptions(req, res) {
  try {
    const [servicios] = await pool.query(
      `SELECT id_servicio AS id, servicio AS nombre, precio_ser AS precio,
        durac_ser AS duracion, id_categ
       FROM servicio ORDER BY servicio`
    );
    const [trabajadores] = await pool.query(
      `SELECT t.id_trab AS id, CONCAT(t.nom_tra, ' ', t.ape_trab) AS nombre,
        t.id_sede, s.nombre_sede AS sede, s.ciudad, ts.id_servicio
       FROM trabajador t
       JOIN trabajador_servicio ts ON ts.id_trab = t.id_trab
       JOIN sede s ON s.id_sede = t.id_sede
       WHERE t.estado = 'Activo'
       ORDER BY t.nom_tra, t.ape_trab`
    );
    const [horarios] = await pool.query(
      `SELECT h.id_hor AS id, h.fecha, h.hora_ini AS horaInicio, h.hora_fin AS horaFin
       FROM horario h
       WHERE h.estado = 'Disponible'
         AND h.fecha >= CURRENT_DATE
         AND NOT EXISTS (
           SELECT 1 FROM reserva_servicio rs WHERE rs.id_hor = h.id_hor
         )
       ORDER BY h.fecha, h.hora_ini`
    );
    return res.json({ servicios, trabajadores, horarios });
  } catch (error) {
    return getDatabaseError(error, res);
  }
}

async function updateProfile(req, res) {
  const idCliente = getClientId(req, res);
  if (!idCliente) return;

  const { nombres, apellidos, documento, telefono, tipoDocumento, correo } = req.body || {};
  const fields = [nombres, apellidos, documento, telefono, tipoDocumento, correo];
  if (fields.some((value) => !String(value || '').trim())) {
    return res.status(400).json({ mensaje: 'Completa todos los datos obligatorios del perfil.' });
  }
  const values = fields.map((value) => String(value).trim());
  const [cleanNombres, cleanApellidos, cleanDocumento, cleanTelefono, cleanTipoDocumento, cleanCorreo] = values;
  if (
    cleanNombres.length > 150 ||
    cleanApellidos.length > 50 ||
    cleanDocumento.length > 20 ||
    cleanTelefono.length > 11 ||
    cleanCorreo.length > 150 ||
    !['CC', 'CE', 'TI', 'Pasaporte'].includes(cleanTipoDocumento) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanCorreo)
  ) {
    return res.status(400).json({ mensaje: 'Revisa los datos y el formato del correo electrónico.' });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [result] = await connection.query(
      `UPDATE cliente
       SET nom_clien = ?, ape_clie = ?, numdoc = ?, tlf = ?, correo = ?, tipodoc = ?
       WHERE id_cliente = ?`,
      [cleanNombres, cleanApellidos, cleanDocumento, cleanTelefono, cleanCorreo, cleanTipoDocumento, idCliente]
    );
    if (!result.affectedRows) {
      await connection.rollback();
      return res.status(404).json({ mensaje: 'No se encontró el perfil de cliente asociado a esta cuenta.' });
    }
    await connection.query(
      'UPDATE cuenta_acceso SET correo = ? WHERE id_cuenta = ? AND id_cliente = ?',
      [cleanCorreo, req.usuario.id, idCliente]
    );
    await connection.commit();
    return res.json({ mensaje: 'Perfil actualizado.' });
  } catch (error) {
    if (connection) await connection.rollback();
    return getDatabaseError(error, res);
  } finally {
    if (connection) connection.release();
  }
}

async function createReservation(req, res) {
  const idCliente = getClientId(req, res);
  if (!idCliente) return;
  const idServicio = Number(req.body?.id_servicio);
  const idTrabajador = Number(req.body?.id_trab);
  const idHorario = Number(req.body?.id_hor);
  if (![idServicio, idTrabajador, idHorario].every((id) => Number.isInteger(id) && id > 0)) {
    return res.status(400).json({ mensaje: 'Selecciona un servicio, especialista y horario válidos.' });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [services] = await connection.query(
      `SELECT s.precio_ser, t.id_sede
       FROM servicio s
       JOIN trabajador_servicio ts ON ts.id_servicio = s.id_servicio
       JOIN trabajador t ON t.id_trab = ts.id_trab
       WHERE s.id_servicio = ? AND t.id_trab = ? AND t.estado = 'Activo'
       LIMIT 1`,
      [idServicio, idTrabajador]
    );
    if (!services.length) {
      await connection.rollback();
      return res.status(400).json({ mensaje: 'Ese especialista no ofrece el servicio seleccionado.' });
    }
    const [slots] = await connection.query(
      `SELECT id_hor, fecha FROM horario
       WHERE id_hor = ? AND estado = 'Disponible' AND fecha >= CURRENT_DATE
       FOR UPDATE`,
      [idHorario]
    );
    if (!slots.length) {
      await connection.rollback();
      return res.status(409).json({ mensaje: 'El horario seleccionado ya no está disponible.' });
    }

    const { precio_ser: precio, id_sede: idSede } = services[0];
    const fecha = slots[0].fecha;
    const [reservation] = await connection.query(
      `INSERT INTO reserva (id_cliente, id_sede, Valor_total, fecha, estado)
       VALUES (?, ?, ?, ?, 'Pendiente')`,
      [idCliente, idSede, precio, fecha]
    );
    const [detail] = await connection.query(
      `INSERT INTO reserva_servicio
       (id_servicio, id_trab, id_reserva, id_hor, valor_servicio)
       VALUES (?, ?, ?, ?, ?)`,
      [idServicio, idTrabajador, reservation.insertId, idHorario, precio]
    );
    await connection.query(
      "UPDATE horario SET estado = 'No disponible' WHERE id_hor = ?",
      [idHorario]
    );
    await connection.commit();
    return res.status(201).json({
      id: reservation.insertId,
      detalleId: detail.insertId,
      mensaje: 'Reserva creada.',
    });
  } catch (error) {
    if (connection) await connection.rollback();
    return getDatabaseError(error, res);
  } finally {
    if (connection) connection.release();
  }
}

async function updateReservation(req, res) {
  const idCliente = getClientId(req, res);
  if (!idCliente) return;
  const idReserva = Number(req.params.id);
  const idServicio = Number(req.body?.id_servicio);
  const idTrabajador = Number(req.body?.id_trab);
  const idHorario = Number(req.body?.id_hor);
  if (
    !Number.isInteger(idReserva) || idReserva <= 0 ||
    ![idServicio, idTrabajador, idHorario].every((id) => Number.isInteger(id) && id > 0)
  ) {
    return res.status(400).json({ mensaje: 'Identificador o datos de reserva inválidos.' });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [current] = await connection.query(
      `SELECT rs.id_reserva_servicio, rs.id_hor
       FROM reserva r
       JOIN reserva_servicio rs ON rs.id_reserva = r.id_reserva
       WHERE r.id_reserva = ? AND r.id_cliente = ?
       FOR UPDATE`,
      [idReserva, idCliente]
    );
    if (current.length !== 1) {
      await connection.rollback();
      return res.status(404).json({ mensaje: 'No se encontró una reserva editable asociada a tu cuenta.' });
    }
    const [services] = await connection.query(
      `SELECT s.precio_ser, t.id_sede
       FROM servicio s
       JOIN trabajador_servicio ts ON ts.id_servicio = s.id_servicio
       JOIN trabajador t ON t.id_trab = ts.id_trab
       WHERE s.id_servicio = ? AND t.id_trab = ? AND t.estado = 'Activo'
       LIMIT 1`,
      [idServicio, idTrabajador]
    );
    if (!services.length) {
      await connection.rollback();
      return res.status(400).json({ mensaje: 'Ese especialista no ofrece el servicio seleccionado.' });
    }
    const [slots] = await connection.query(
      `SELECT id_hor, fecha FROM horario
       WHERE id_hor = ? AND fecha >= CURRENT_DATE
         AND (estado = 'Disponible' OR id_hor = ?)
         AND NOT EXISTS (
           SELECT 1 FROM reserva_servicio rs
           WHERE rs.id_hor = horario.id_hor AND rs.id_reserva_servicio <> ?
         )
       FOR UPDATE`,
      [idHorario, current[0].id_hor, current[0].id_reserva_servicio]
    );
    if (!slots.length) {
      await connection.rollback();
      return res.status(409).json({ mensaje: 'El horario seleccionado ya no está disponible.' });
    }

    const { precio_ser: precio, id_sede: idSede } = services[0];
    await connection.query(
      `UPDATE reserva SET id_sede = ?, fecha = ?, Valor_total = ?
       WHERE id_reserva = ? AND id_cliente = ?`,
      [idSede, slots[0].fecha, precio, idReserva, idCliente]
    );
    await connection.query(
      `UPDATE reserva_servicio
       SET id_servicio = ?, id_trab = ?, id_hor = ?, valor_servicio = ?
       WHERE id_reserva_servicio = ?`,
      [idServicio, idTrabajador, idHorario, precio, current[0].id_reserva_servicio]
    );
    if (Number(current[0].id_hor) !== idHorario) {
      await connection.query(
        "UPDATE horario SET estado = 'Disponible' WHERE id_hor = ?",
        [current[0].id_hor]
      );
    }
    await connection.query(
      "UPDATE horario SET estado = 'No disponible' WHERE id_hor = ?",
      [idHorario]
    );
    await connection.commit();
    return res.json({ mensaje: 'Reserva actualizada.' });
  } catch (error) {
    if (connection) await connection.rollback();
    return getDatabaseError(error, res);
  } finally {
    if (connection) connection.release();
  }
}

async function deleteReservation(req, res) {
  const idCliente = getClientId(req, res);
  if (!idCliente) return;
  const idReserva = Number(req.params.id);
  if (!Number.isInteger(idReserva) || idReserva <= 0) {
    return res.status(400).json({ mensaje: 'Identificador de reserva inválido.' });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [reservations] = await connection.query(
      'SELECT id_reserva FROM reserva WHERE id_reserva = ? AND id_cliente = ? FOR UPDATE',
      [idReserva, idCliente]
    );
    if (!reservations.length) {
      await connection.rollback();
      return res.status(404).json({ mensaje: 'No se encontró la reserva asociada a tu cuenta.' });
    }
    const [slots] = await connection.query(
      'SELECT id_hor FROM reserva_servicio WHERE id_reserva = ?',
      [idReserva]
    );
    await connection.query('DELETE FROM reserva_servicio WHERE id_reserva = ?', [idReserva]);
    await connection.query('DELETE FROM reserva WHERE id_reserva = ?', [idReserva]);
    for (const slot of slots) {
      await connection.query(
        "UPDATE horario SET estado = 'Disponible' WHERE id_hor = ?",
        [slot.id_hor]
      );
    }
    await connection.commit();
    return res.status(204).end();
  } catch (error) {
    if (connection) await connection.rollback();
    return getDatabaseError(error, res);
  } finally {
    if (connection) connection.release();
  }
}

module.exports = {
  getDashboard,
  getServices,
  getBookingOptions,
  updateProfile,
  createReservation,
  updateReservation,
  deleteReservation,
};
