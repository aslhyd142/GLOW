const pool = require('../config/db');

function getWorkerId(req, res) {
  const idTrabajador = Number(req.usuario.id_trab);
  if (!Number.isInteger(idTrabajador) || idTrabajador <= 0) {
    res.status(403).json({ mensaje: 'La cuenta de especialista no está vinculada a un trabajador.' });
    return null;
  }
  return idTrabajador;
}

function getDatabaseError(error, res) {
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ mensaje: 'El horario seleccionado ya fue asignado a otra reserva.' });
  }
  if (['ER_NO_REFERENCED_ROW_2', 'ER_ROW_IS_REFERENCED_2'].includes(error.code)) {
    return res.status(409).json({ mensaje: 'No se puede completar la operación porque hay registros relacionados.' });
  }
  console.error('Error en operaciones de especialista:', error);
  return res.status(500).json({ mensaje: 'No se pudo completar la operación en la base de datos.' });
}

async function getDashboard(req, res) {
  const idTrabajador = getWorkerId(req, res);
  if (!idTrabajador) return;
  try {
    const [trabajadores] = await pool.query(
      `SELECT t.id_trab AS id, t.nom_tra AS nombres, t.ape_trab AS apellidos,
        t.estado, s.nombre_sede AS sede
       FROM trabajador t JOIN sede s ON s.id_sede = t.id_sede
       WHERE t.id_trab = ? LIMIT 1`,
      [idTrabajador]
    );
    if (!trabajadores.length) {
      return res.status(404).json({ mensaje: 'No se encontró el perfil de especialista asociado a esta cuenta.' });
    }
    const [citas] = await pool.query(
      `SELECT rs.id_reserva_servicio AS id, r.id_reserva AS reservaId,
        r.fecha, h.hora_ini AS horaInicio, h.hora_fin AS horaFin,
        r.estado, r.Valor_total AS total, c.id_cliente AS clienteId,
        CONCAT(c.nom_clien, ' ', c.ape_clie) AS cliente,
        s.id_servicio AS servicioId, s.servicio, rs.valor_servicio AS valor,
        h.id_hor AS horarioId
       FROM reserva_servicio rs
       JOIN reserva r ON r.id_reserva = rs.id_reserva
       JOIN cliente c ON c.id_cliente = r.id_cliente
       JOIN servicio s ON s.id_servicio = rs.id_servicio
       JOIN horario h ON h.id_hor = rs.id_hor
       WHERE rs.id_trab = ?
       ORDER BY r.fecha DESC, h.hora_ini DESC`,
      [idTrabajador]
    );
    return res.json({ trabajador: trabajadores[0], citas });
  } catch (error) {
    return getDatabaseError(error, res);
  }
}

async function getOptions(req, res) {
  const idTrabajador = getWorkerId(req, res);
  if (!idTrabajador) return;
  try {
    const [clientes] = await pool.query(
      `SELECT id_cliente AS value, CONCAT(nom_clien, ' ', ape_clie) AS label
       FROM cliente ORDER BY nom_clien, ape_clie`
    );
    const [servicios] = await pool.query(
      `SELECT s.id_servicio AS value, s.servicio AS label
       FROM servicio s
       JOIN trabajador_servicio ts ON ts.id_servicio = s.id_servicio
       WHERE ts.id_trab = ?
       ORDER BY s.servicio`,
      [idTrabajador]
    );
    const [horarios] = await pool.query(
      `SELECT h.id_hor AS value,
        CONCAT(h.fecha, ' · ', h.hora_ini, ' - ', h.hora_fin) AS label
       FROM horario h
       WHERE h.estado = 'Disponible' AND h.fecha >= CURRENT_DATE
         AND NOT EXISTS (
           SELECT 1 FROM reserva_servicio rs WHERE rs.id_hor = h.id_hor
         )
       ORDER BY h.fecha, h.hora_ini`
    );
    return res.json({ clientes, servicios, horarios });
  } catch (error) {
    return getDatabaseError(error, res);
  }
}

async function createAppointment(req, res) {
  const idTrabajador = getWorkerId(req, res);
  if (!idTrabajador) return;
  const idCliente = Number(req.body?.id_cliente);
  const idServicio = Number(req.body?.id_servicio);
  const idHorario = Number(req.body?.id_hor);
  if (![idCliente, idServicio, idHorario].every((id) => Number.isInteger(id) && id > 0)) {
    return res.status(400).json({ mensaje: 'Selecciona un cliente, servicio y horario válidos.' });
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
      return res.status(400).json({ mensaje: 'No tienes habilitado el servicio seleccionado.' });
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
    const [reservation] = await connection.query(
      `INSERT INTO reserva (id_cliente, id_sede, Valor_total, fecha, estado)
       VALUES (?, ?, ?, ?, 'Pendiente')`,
      [idCliente, idSede, precio, slots[0].fecha]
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
      id: detail.insertId,
      reservaId: reservation.insertId,
      mensaje: 'Cita creada.',
    });
  } catch (error) {
    if (connection) await connection.rollback();
    return getDatabaseError(error, res);
  } finally {
    if (connection) connection.release();
  }
}

async function updateAppointment(req, res) {
  const idTrabajador = getWorkerId(req, res);
  if (!idTrabajador) return;
  const idDetalle = Number(req.params.id);
  const idServicio = Number(req.body?.id_servicio);
  const idHorario = Number(req.body?.id_hor);
  const estado = String(req.body?.estado || '').trim();
  if (
    !Number.isInteger(idDetalle) || idDetalle <= 0 ||
    !Number.isInteger(idServicio) || idServicio <= 0 ||
    !Number.isInteger(idHorario) || idHorario <= 0 ||
    !['Pendiente', 'Confirmada', 'Finalizada', 'Cancelada'].includes(estado)
  ) {
    return res.status(400).json({ mensaje: 'Revisa el estado, servicio y horario de la cita.' });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [current] = await connection.query(
      `SELECT rs.id_reserva_servicio, rs.id_reserva, rs.id_hor,
        r.id_sede, r.fecha
       FROM reserva_servicio rs
       JOIN reserva r ON r.id_reserva = rs.id_reserva
       WHERE rs.id_reserva_servicio = ? AND rs.id_trab = ?
       FOR UPDATE`,
      [idDetalle, idTrabajador]
    );
    if (!current.length) {
      await connection.rollback();
      return res.status(404).json({ mensaje: 'No se encontró una cita asignada a tu cuenta.' });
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
      return res.status(400).json({ mensaje: 'No tienes habilitado el servicio seleccionado.' });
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
      [idHorario, current[0].id_hor, idDetalle]
    );
    if (!slots.length) {
      await connection.rollback();
      return res.status(409).json({ mensaje: 'El horario seleccionado ya no está disponible.' });
    }

    const { precio_ser: precio, id_sede: idSede } = services[0];
    await connection.query(
      `UPDATE reserva
       SET id_sede = ?, fecha = ?, Valor_total = ?, estado = ?
       WHERE id_reserva = ?`,
      [idSede, slots[0].fecha, precio, estado, current[0].id_reserva]
    );
    await connection.query(
      `UPDATE reserva_servicio
       SET id_servicio = ?, id_hor = ?, valor_servicio = ?
       WHERE id_reserva_servicio = ? AND id_trab = ?`,
      [idServicio, idHorario, precio, idDetalle, idTrabajador]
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
    return res.json({ mensaje: 'Cita actualizada.' });
  } catch (error) {
    if (connection) await connection.rollback();
    return getDatabaseError(error, res);
  } finally {
    if (connection) connection.release();
  }
}

async function deleteAppointment(req, res) {
  const idTrabajador = getWorkerId(req, res);
  if (!idTrabajador) return;
  const idDetalle = Number(req.params.id);
  if (!Number.isInteger(idDetalle) || idDetalle <= 0) {
    return res.status(400).json({ mensaje: 'Identificador de cita inválido.' });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [appointments] = await connection.query(
      `SELECT id_reserva_servicio, id_reserva, id_hor
       FROM reserva_servicio
       WHERE id_reserva_servicio = ? AND id_trab = ?
       FOR UPDATE`,
      [idDetalle, idTrabajador]
    );
    if (!appointments.length) {
      await connection.rollback();
      return res.status(404).json({ mensaje: 'No se encontró una cita asignada a tu cuenta.' });
    }
    const appointment = appointments[0];
    await connection.query(
      'DELETE FROM reserva_servicio WHERE id_reserva_servicio = ? AND id_trab = ?',
      [idDetalle, idTrabajador]
    );
    await connection.query(
      "UPDATE horario SET estado = 'Disponible' WHERE id_hor = ?",
      [appointment.id_hor]
    );
    const [remaining] = await connection.query(
      `SELECT COUNT(*) AS total, COALESCE(SUM(valor_servicio), 0) AS valor
       FROM reserva_servicio WHERE id_reserva = ?`,
      [appointment.id_reserva]
    );
    if (Number(remaining[0].total) === 0) {
      await connection.query('DELETE FROM reserva WHERE id_reserva = ?', [appointment.id_reserva]);
    } else {
      await connection.query(
        'UPDATE reserva SET Valor_total = ? WHERE id_reserva = ?',
        [remaining[0].valor, appointment.id_reserva]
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
  getOptions,
  createAppointment,
  updateAppointment,
  deleteAppointment,
};
