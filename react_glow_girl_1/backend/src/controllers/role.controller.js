const pool = require('../config/db');
const authController = require('./auth.controller');

function formatearHora12(hora24) {
  const [hStr, mStr] = String(hora24 || '08:00').split(':');
  const h = Number(hStr);
  const m = mStr || '00';
  const sufijo = h >= 12 ? 'PM' : 'AM';
  const hora12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hora12).padStart(2, '0')}:${m} ${sufijo}`;
}

function generarFranjasSede(horaApertura, horaCierre) {
  const [iniH, iniM] = String(horaApertura || '08:00:00').split(':').map(Number);
  const [finH, finM] = String(horaCierre || '19:00:00').split(':').map(Number);

  const inicioMin = (iniH || 8) * 60 + (iniM || 0);
  const finMin = (finH || 19) * 60 + (finM || 0);
  const intervalo = 60;
  const franjas = [];

  for (let actual = inicioMin, idx = 1; actual + intervalo <= finMin; actual += intervalo, idx++) {
    const hIni = Math.floor(actual / 60);
    const mIni = actual % 60;
    const hFin = Math.floor((actual + intervalo) / 60);
    const mFin = (actual + intervalo) % 60;

    const ini24 = `${String(hIni).padStart(2, '0')}:${String(mIni).padStart(2, '0')}:00`;
    const fin24 = `${String(hFin).padStart(2, '0')}:${String(mFin).padStart(2, '0')}:00`;

    franjas.push({
      id_slot: `slot_${idx}`,
      hora_ini: ini24,
      hora_fin: fin24,
      etiqueta: `${formatearHora12(ini24)} - ${formatearHora12(fin24)}`,
    });
  }

  return franjas;
}

async function obtenerClientePorUsuario(usuario) {
  if (usuario?.id_cliente) {
    const [rows] = await pool.query(
      'SELECT id_cliente, nom_clien, ape_clie, numdoc, tlf, correo, tipodoc FROM Cliente WHERE id_cliente = ?',
      [usuario.id_cliente]
    );
    if (rows[0]) return rows[0];
  }
  if (usuario?.email) {
    const [rows] = await pool.query(
      'SELECT id_cliente, nom_clien, ape_clie, numdoc, tlf, correo, tipodoc FROM Cliente WHERE correo = ?',
      [usuario.email]
    );
    if (rows[0]) return rows[0];
  }
  return null;
}

async function obtenerTrabajadorPorUsuario(usuario) {
  if (usuario?.id_trab) {
    const [rows] = await pool.query(
      'SELECT id_trab, nom_tra, ape_trab, estado, id_sede FROM Trabajador WHERE id_trab = ?',
      [usuario.id_trab]
    );
    if (rows[0]) return rows[0];
  }
  if (usuario?.nombre) {
    const parteNombre = String(usuario.nombre).split('.')[0].replace('_', ' ');
    const [rows] = await pool.query(
      'SELECT id_trab, nom_tra, ape_trab, estado, id_sede FROM Trabajador WHERE LOWER(nom_tra) LIKE LOWER(?) LIMIT 1',
      [`%${parteNombre}%`]
    );
    if (rows[0]) return rows[0];
  }
  return null;
}

async function clientDashboard(req, res) {
  try {
    const clienteRow = await obtenerClientePorUsuario(req.usuario);
    const cliente = clienteRow
      ? {
          id: clienteRow.id_cliente,
          nombres: clienteRow.nom_clien,
          apellidos: clienteRow.ape_clie,
          tipoDocumento: clienteRow.tipodoc,
          documento: clienteRow.numdoc,
          telefono: clienteRow.tlf,
          correo: clienteRow.correo,
        }
      : null;

    let reservas = [];
    if (clienteRow) {
      const [rows] = await pool.query(
        `SELECT
           r.id_reserva AS id,
           r.fecha,
           r.Valor_total AS total,
           r.estado,
           s.nombre_sede AS sede,
           ser.servicio,
           h.hora_ini AS horaInicio,
           CONCAT(t.nom_tra, ' ', t.ape_trab) AS especialista,
           CASE WHEN r.fecha >= CURDATE() AND r.estado IN ('Pendiente', 'Confirmada') THEN 1 ELSE 0 END AS esProxima,
           CASE WHEN r.estado = 'Finalizada' OR r.fecha < CURDATE() THEN 1 ELSE 0 END AS realizada
         FROM Reserva r
         INNER JOIN Sede s ON s.id_sede = r.id_sede
         LEFT JOIN Reserva_Servicio rs ON rs.id_reserva = r.id_reserva
         LEFT JOIN Servicio ser ON ser.id_servicio = rs.id_servicio
         LEFT JOIN Horario h ON h.id_hor = rs.id_hor
         LEFT JOIN Trabajador t ON t.id_trab = rs.id_trab
         WHERE r.id_cliente = ?
         ORDER BY r.fecha DESC, r.id_reserva DESC`,
        [clienteRow.id_cliente]
      );
      reservas = rows;
    }

    return res.json({ cliente, reservas });
  } catch (error) {
    console.error('Error en clientDashboard:', error);
    return res.status(500).json({ mensaje: 'Error al cargar el panel del cliente' });
  }
}

async function clientServices(req, res) {
  try {
    const [servicios] = await pool.query(
      `SELECT
         ser.id_servicio AS id,
         ser.servicio AS nombre,
         CONCAT('Duración aproximada: ', ser.durac_ser, ' minutos') AS descripcion,
         ser.precio_ser AS precio,
         ser.durac_ser AS duracion,
         c.categoria
       FROM Servicio ser
       INNER JOIN Categoria c ON c.id_categ = ser.id_categ
       ORDER BY ser.servicio`
    );

    const [sedes] = await pool.query(
      `SELECT id_sede, nombre_sede, direccion, ciudad, hora_apertura, hora_cierre
       FROM Sede
       WHERE estado = 'Activa'
       ORDER BY nombre_sede`
    );

    const [trabajadoresRows] = await pool.query(
      `SELECT t.id_trab, t.nom_tra, t.ape_trab, t.id_sede, ts.id_servicio
       FROM Trabajador t
       LEFT JOIN Trabajador_Servicio ts ON ts.id_trab = t.id_trab
       WHERE t.estado = 'Activo'
       ORDER BY t.nom_tra, t.ape_trab`
    );

    const mapaTrabajadores = new Map();
    for (const row of trabajadoresRows) {
      if (!mapaTrabajadores.has(row.id_trab)) {
        mapaTrabajadores.set(row.id_trab, {
          id_trab: row.id_trab,
          nom_tra: row.nom_tra,
          ape_trab: row.ape_trab,
          id_sede: row.id_sede,
          servicios_ids: [],
        });
      }
      if (row.id_servicio) {
        mapaTrabajadores.get(row.id_trab).servicios_ids.push(row.id_servicio);
      }
    }
    const trabajadores = Array.from(mapaTrabajadores.values());

    const franjasPorSede = {};
    for (const s of sedes) {
      franjasPorSede[s.id_sede] = generarFranjasSede(s.hora_apertura, s.hora_cierre);
    }
    const franjasDefecto = generarFranjasSede('08:00:00', '19:00:00');

    const [ocupados] = await pool.query(
      `SELECT rs.id_trab, h.hora_ini, h.hora_fin, r.fecha
       FROM Reserva_Servicio rs
       INNER JOIN Reserva r ON r.id_reserva = rs.id_reserva
       INNER JOIN Horario h ON h.id_hor = rs.id_hor
       WHERE r.estado <> 'Cancelada'`
    );

    return res.json({
      servicios,
      sedes,
      trabajadores,
      franjasPorSede,
      franjasDefecto,
      ocupados,
    });
  } catch (error) {
    console.error('Error en clientServices:', error);
    return res.status(500).json({ mensaje: 'Error al cargar opciones para agendar' });
  }
}

async function crearReservaCliente(req, res) {
  const conexion = await pool.getConnection();
  try {
    const clienteRow = await obtenerClientePorUsuario(req.usuario);
    if (!clienteRow) {
      return res.status(400).json({ mensaje: 'Tu cuenta no tiene un perfil de cliente asociado.' });
    }

    const { id_sede, id_servicio, id_trab, fecha, hora_ini, hora_fin, id_hor } = req.body;
    const idClienteFinal = req.body.id_cliente || clienteRow.id_cliente;

    if (!idClienteFinal || !id_servicio || !id_trab || !fecha) {
      return res.status(400).json({ mensaje: 'Selecciona sede, servicio, especialista, fecha y horario.' });
    }

    await conexion.beginTransaction();

    const [[servicio]] = await conexion.query('SELECT precio_ser FROM Servicio WHERE id_servicio = ?', [id_servicio]);
    const [[trabajador]] = await conexion.query('SELECT id_sede FROM Trabajador WHERE id_trab = ?', [id_trab]);

    if (!servicio || !trabajador) {
      await conexion.rollback();
      return res.status(400).json({ mensaje: 'Servicio o especialista no válido.' });
    }

    let horaIniFinal = hora_ini;
    let horaFinFinal = hora_fin;

    if (!horaIniFinal && id_hor) {
      const [[horRow]] = await conexion.query('SELECT hora_ini, hora_fin FROM Horario WHERE id_hor = ?', [id_hor]);
      if (horRow) {
        horaIniFinal = horRow.hora_ini;
        horaFinFinal = horRow.hora_fin;
      }
    }

    if (!horaIniFinal) {
      await conexion.rollback();
      return res.status(400).json({ mensaje: 'Debes seleccionar un horario.' });
    }

    const horaNum = Number(String(horaIniFinal).split(':')[0]);
    if (!horaFinFinal) {
      horaFinFinal = `${String((horaNum + 1) % 24).padStart(2, '0')}:00:00`;
    }

    const [choques] = await conexion.query(
      `SELECT rs.id_reserva_servicio
       FROM Reserva_Servicio rs
       INNER JOIN Reserva r ON r.id_reserva = rs.id_reserva
       INNER JOIN Horario h ON h.id_hor = rs.id_hor
       WHERE rs.id_trab = ?
         AND r.fecha = ?
         AND h.hora_ini = ?
         AND r.estado <> 'Cancelada'
       FOR UPDATE`,
      [id_trab, fecha, horaIniFinal]
    );

    if (choques.length > 0) {
      await conexion.rollback();
      return res.status(409).json({
        mensaje: 'Ese especialista ya tiene una cita agendada en esa fecha y hora.',
      });
    }

    const [horariosExistentes] = await conexion.query(
      `SELECT h.id_hor
       FROM Horario h
       LEFT JOIN Reserva_Servicio rs ON rs.id_hor = h.id_hor
       WHERE h.fecha = ? AND h.hora_ini = ? AND rs.id_reserva_servicio IS NULL
       LIMIT 1`,
      [fecha, horaIniFinal]
    );

    let idHorarioFinal = horariosExistentes[0]?.id_hor;
    if (!idHorarioFinal) {
      const [resHor] = await conexion.query(
        "INSERT INTO Horario (fecha, hora_ini, hora_fin, estado) VALUES (?, ?, ?, 'Disponible')",
        [fecha, horaIniFinal, horaFinFinal]
      );
      idHorarioFinal = resHor.insertId;
    }

    const sedeFinal = id_sede || trabajador.id_sede;

    const [resReserva] = await conexion.query(
      "INSERT INTO Reserva (id_cliente, id_sede, Valor_total, fecha, estado) VALUES (?, ?, ?, ?, 'Pendiente')",
      [idClienteFinal, sedeFinal, servicio.precio_ser, fecha]
    );

    await conexion.query(
      'INSERT INTO Reserva_Servicio (id_servicio, id_trab, id_reserva, id_hor, valor_servicio) VALUES (?, ?, ?, ?, ?)',
      [id_servicio, id_trab, resReserva.insertId, idHorarioFinal, servicio.precio_ser]
    );

    await conexion.commit();
    return res.status(201).json({ mensaje: 'Reserva agendada correctamente' });
  } catch (error) {
    await conexion.rollback();
    console.error('Error al crear reserva:', error);
    return res.status(500).json({ mensaje: error.sqlMessage || 'Error al agendar reserva' });
  } finally {
    conexion.release();
  }
}

async function specialistDashboard(req, res) {
  try {
    const trabajadorRow = await obtenerTrabajadorPorUsuario(req.usuario);
    if (!trabajadorRow) {
      return res.json({ trabajador: null, citas: [] });
    }

    const [citas] = await pool.query(
      `SELECT
         rs.id_reserva_servicio AS id,
         r.fecha,
         h.hora_ini AS horaInicio,
         h.hora_fin AS horaFin,
         r.estado,
         ser.servicio,
         CONCAT(c.nom_clien, ' ', c.ape_clie) AS cliente,
         s.nombre_sede AS sede
       FROM Reserva_Servicio rs
       INNER JOIN Reserva r ON r.id_reserva = rs.id_reserva
       INNER JOIN Horario h ON h.id_hor = rs.id_hor
       INNER JOIN Servicio ser ON ser.id_servicio = rs.id_servicio
       INNER JOIN Cliente c ON c.id_cliente = r.id_cliente
       INNER JOIN Sede s ON s.id_sede = r.id_sede
       WHERE rs.id_trab = ?
       ORDER BY r.fecha ASC, h.hora_ini ASC`,
      [trabajadorRow.id_trab]
    );

    return res.json({ trabajador: trabajadorRow, citas });
  } catch (error) {
    console.error('Error en specialistDashboard:', error);
    return res.status(500).json({ mensaje: 'Error al cargar la agenda del especialista' });
  }
}

async function specialistOptions(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT
         id_hor AS value,
         CONCAT(fecha, ' · ', TIME_FORMAT(hora_ini, '%h:%i %p'), ' - ', TIME_FORMAT(hora_fin, '%h:%i %p'), ' (', estado, ')') AS label
       FROM Horario
       ORDER BY fecha ASC, hora_ini ASC`
    );
    return res.json({ horarios: rows });
  } catch (error) {
    console.error('Error en specialistOptions:', error);
    return res.status(500).json({ mensaje: 'Error al cargar disponibilidad' });
  }
}

module.exports = {
  clientDashboard,
  clientServices,
  crearReservaCliente,
  specialistDashboard,
  specialistOptions,
};

