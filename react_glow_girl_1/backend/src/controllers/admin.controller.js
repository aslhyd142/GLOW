const pool = require('../config/db');

const RECURSOS_CONFIG = {
  resources: {
    peluquerias: {
      columns: ['id', 'nombre'],
      fields: [
        { name: 'nombre', label: 'Nombre', type: 'text', required: true },
      ],
    },
    salones: {
      columns: ['id', 'id_peluqueria', 'nombre_sede', 'direccion', 'ciudad', 'hora_apertura', 'hora_cierre', 'estado'],
      fields: [
        { name: 'id_peluqueria', label: 'Peluquería', type: 'select', required: true, optionsFrom: 'peluquerias' },
        { name: 'nombre_sede', label: 'Nombre de la sede', type: 'text', required: true },
        { name: 'direccion', label: 'Dirección', type: 'text', required: true },
        { name: 'ciudad', label: 'Ciudad', type: 'text', required: true },
        { name: 'hora_apertura', label: 'Hora apertura', type: 'time', required: true },
        { name: 'hora_cierre', label: 'Hora cierre', type: 'time', required: true },
        {
          name: 'estado',
          label: 'Estado',
          type: 'select',
          required: true,
          options: ['Activa', 'Inactiva'],
        },
      ],
    },
    clientes: {
      columns: ['id', 'nom_clien', 'ape_clie', 'tipodoc', 'numdoc', 'tlf', 'correo'],
      fields: [
        { name: 'nom_clien', label: 'Nombres', type: 'text', required: true },
        { name: 'ape_clie', label: 'Apellidos', type: 'text', required: true },
        {
          name: 'tipodoc',
          label: 'Tipo documento',
          type: 'select',
          required: true,
          options: ['CC', 'TI', 'CE', 'PASS'],
        },
        { name: 'numdoc', label: 'Número documento', type: 'text', required: true },
        { name: 'tlf', label: 'Teléfono', type: 'text', required: true },
        { name: 'correo', label: 'Correo', type: 'email', required: true },
      ],
    },
    categorias: {
      columns: ['id', 'categoria'],
      fields: [
        { name: 'categoria', label: 'Categoría', type: 'text', required: true },
      ],
    },
    fotos_sede: {
      columns: ['id', 'id_sede', 'fotos'],
      fields: [
        { name: 'id_sede', label: 'Sede', type: 'select', required: true, optionsFrom: 'sedes' },
        { name: 'fotos', label: 'Archivo / URL de foto', type: 'text', required: true },
      ],
    },
    servicios: {
      columns: ['id', 'id_categ', 'servicio', 'precio_ser', 'durac_ser'],
      fields: [
        { name: 'id_categ', label: 'Categoría', type: 'select', required: true, optionsFrom: 'categorias' },
        { name: 'servicio', label: 'Servicio', type: 'text', required: true },
        { name: 'precio_ser', label: 'Precio', type: 'number', required: true },
        { name: 'durac_ser', label: 'Duración (min)', type: 'number', required: true },
      ],
    },
    fotos_servicios: {
      columns: ['id', 'id_servicio', 'fotosser'],
      fields: [
        { name: 'id_servicio', label: 'Servicio', type: 'select', required: true, optionsFrom: 'servicios' },
        { name: 'fotosser', label: 'Archivo / URL de foto', type: 'text', required: true },
      ],
    },
    trabajadores: {
      columns: ['id', 'id_sede', 'nom_tra', 'ape_trab', 'estado'],
      fields: [
        { name: 'id_sede', label: 'Sede', type: 'select', required: true, optionsFrom: 'sedes' },
        { name: 'nom_tra', label: 'Nombres', type: 'text', required: true },
        { name: 'ape_trab', label: 'Apellidos', type: 'text', required: true },
        {
          name: 'estado',
          label: 'Estado',
          type: 'select',
          required: true,
          options: ['Activo', 'Inactivo'],
        },
      ],
    },
    trabajador_servicios: {
      columns: ['id', 'id_trab', 'id_servicio'],
      fields: [
        { name: 'id_trab', label: 'Trabajador', type: 'select', required: true, optionsFrom: 'trabajadores' },
        { name: 'id_servicio', label: 'Servicio', type: 'select', required: true, optionsFrom: 'servicios' },
      ],
    },
    horarios: {
      columns: ['id', 'fecha', 'hora_ini', 'hora_fin', 'estado'],
      fields: [
        { name: 'fecha', label: 'Fecha', type: 'date', required: true },
        { name: 'hora_ini', label: 'Hora inicio', type: 'time', required: true },
        { name: 'hora_fin', label: 'Hora fin', type: 'time', required: true },
        {
          name: 'estado',
          label: 'Estado',
          type: 'select',
          required: true,
          options: ['Disponible', 'No disponible'],
        },
      ],
    },
    reservas: {
      columns: ['id', 'id_cliente', 'id_sede', 'fecha', 'Valor_total', 'estado'],
      fields: [
        { name: 'id_cliente', label: 'Cliente', type: 'select', required: true, optionsFrom: 'clientes' },
        { name: 'id_sede', label: 'Sede', type: 'select', required: true, optionsFrom: 'sedes' },
        { name: 'fecha', label: 'Fecha', type: 'date', required: true },
        { name: 'Valor_total', label: 'Valor total', type: 'number', required: true },
        {
          name: 'estado',
          label: 'Estado',
          type: 'select',
          required: true,
          options: ['Pendiente', 'Confirmada', 'Finalizada', 'Cancelada'],
        },
      ],
    },
    reserva_servicios: {
      columns: ['id', 'id_reserva', 'id_servicio', 'id_trab', 'id_hor', 'valor_servicio'],
      fields: [
        { name: 'id_reserva', label: 'Reserva', type: 'select', required: true, optionsFrom: 'reservas' },
        { name: 'id_servicio', label: 'Servicio', type: 'select', required: true, optionsFrom: 'servicios' },
        { name: 'id_trab', label: 'Trabajador', type: 'select', required: true, optionsFrom: 'trabajadores' },
        { name: 'id_hor', label: 'Horario', type: 'select', required: true, optionsFrom: 'horarios' },
        { name: 'valor_servicio', label: 'Valor servicio', type: 'number', required: true },
      ],
    },
  },
};

async function obtenerMetadata(req, res) {
  try {
    const [peluquerias] = await pool.query('SELECT id_peluqueria AS value, nombre AS label FROM peluqueria ORDER BY nombre');
    const [sedes] = await pool.query('SELECT id_sede AS value, nombre_sede AS label FROM sede ORDER BY nombre_sede');
    const [clientes] = await pool.query(
      "SELECT id_cliente AS value, CONCAT(nom_clien, ' ', ape_clie) AS label FROM cliente ORDER BY nom_clien"
    );
    const [categorias] = await pool.query('SELECT id_categ AS value, categoria AS label FROM categoria ORDER BY categoria');
    const [servicios] = await pool.query('SELECT id_servicio AS value, servicio AS label FROM servicio ORDER BY servicio');
    const [trabajadores] = await pool.query(
      "SELECT id_trab AS value, CONCAT(nom_tra, ' ', ape_trab) AS label FROM trabajador ORDER BY nom_tra"
    );
    const [horarios] = await pool.query(
      "SELECT id_hor AS value, CONCAT(fecha, ' ', TIME_FORMAT(hora_ini, '%H:%i'), '-', TIME_FORMAT(hora_fin, '%H:%i')) AS label FROM horario ORDER BY fecha DESC, hora_ini"
    );
    const [reservas] = await pool.query(
      "SELECT r.id_reserva AS value, CONCAT('#', r.id_reserva, ' - ', c.nom_clien, ' ', c.ape_clie, ' (', r.fecha, ')') AS label FROM reserva r JOIN cliente c ON c.id_cliente = r.id_cliente ORDER BY r.id_reserva DESC"
    );

    return res.json({
      resources: RECURSOS_CONFIG.resources,
      options: {
        peluquerias,
        sedes,
        clientes,
        categorias,
        servicios,
        trabajadores,
        horarios,
        reservas,
      },
    });
  } catch (error) {
    console.error('Error en obtenerMetadata:', error);
    return res.status(500).json({ mensaje: 'Error al cargar la configuración de recursos' });
  }
}

async function overview(req, res) {
  try {
    const [[{ total: salones }]] = await pool.query('SELECT COUNT(*) AS total FROM sede');
    const [[{ total: clientes }]] = await pool.query('SELECT COUNT(*) AS total FROM cliente');
    const [[{ total: servicios }]] = await pool.query('SELECT COUNT(*) AS total FROM servicio');
    const [[{ total: trabajadores }]] = await pool.query('SELECT COUNT(*) AS total FROM trabajador');
    const [[{ total: reservas }]] = await pool.query('SELECT COUNT(*) AS total FROM reserva');

    return res.json({ salones, clientes, servicios, trabajadores, reservas });
  } catch (error) {
    console.error('Error en overview:', error);
    return res.status(500).json({ mensaje: 'Error al cargar el resumen' });
  }
}

async function listar(req, res) {
  const { resource } = req.params;
  try {
    let rows = [];
    switch (resource) {
      case 'peluquerias':
        [rows] = await pool.query('SELECT id_peluqueria AS id, nombre FROM peluqueria ORDER BY id_peluqueria DESC');
        break;
      case 'salones':
        [rows] = await pool.query(
          'SELECT id_sede AS id, id_peluqueria, nombre_sede, direccion, ciudad, hora_apertura, hora_cierre, estado FROM sede ORDER BY id_sede DESC'
        );
        break;
      case 'clientes':
        [rows] = await pool.query(
          'SELECT id_cliente AS id, nom_clien, ape_clie, tipodoc, numdoc, tlf, correo FROM cliente ORDER BY id_cliente DESC'
        );
        break;
      case 'categorias':
        [rows] = await pool.query('SELECT id_categ AS id, categoria FROM categoria ORDER BY id_categ DESC');
        break;
      case 'fotos_sede':
        [rows] = await pool.query('SELECT id_fotospe AS id, id_sede, fotos FROM fotospe ORDER BY id_fotospe DESC');
        break;
      case 'servicios':
        [rows] = await pool.query(
          'SELECT id_servicio AS id, id_categ, servicio, precio_ser, durac_ser FROM servicio ORDER BY id_servicio DESC'
        );
        break;
      case 'fotos_servicios':
        [rows] = await pool.query(
          'SELECT id_fotosser AS id, id_servicio, fotosser FROM fotosser ORDER BY id_fotosser DESC'
        );
        break;
      case 'trabajadores':
        [rows] = await pool.query(
          'SELECT id_trab AS id, id_sede, nom_tra, ape_trab, estado FROM trabajador ORDER BY id_trab DESC'
        );
        break;
      case 'trabajador_servicios':
        [rows] = await pool.query(
          "SELECT CONCAT(id_trab, '-', id_servicio) AS id, id_trab, id_servicio FROM trabajador_servicio ORDER BY id_trab, id_servicio"
        );
        break;
      case 'horarios':
        [rows] = await pool.query(
          'SELECT id_hor AS id, fecha, hora_ini, hora_fin, estado FROM horario ORDER BY id_hor DESC'
        );
        break;
      case 'reservas':
        [rows] = await pool.query(
          `SELECT r.id_reserva AS id, r.id_cliente, r.id_sede, r.fecha, r.Valor_total, r.estado,
                  CONCAT(c.nom_clien, ' ', c.ape_clie) AS cliente
           FROM reserva r
           LEFT JOIN cliente c ON c.id_cliente = r.id_cliente
           ORDER BY r.id_reserva DESC`
        );
        break;
      case 'reserva_servicios':
        [rows] = await pool.query(
          'SELECT id_reserva_servicio AS id, id_reserva, id_servicio, id_trab, id_hor, valor_servicio FROM reserva_servicio ORDER BY id_reserva_servicio DESC'
        );
        break;
      default:
        return res.status(404).json({ mensaje: 'Recurso no encontrado' });
    }
    return res.json(rows);
  } catch (error) {
    console.error(`Error al listar ${resource}:`, error);
    return res.status(500).json({ mensaje: error.sqlMessage || 'Error al consultar registros' });
  }
}

async function crear(req, res) {
  const { resource } = req.params;
  const b = req.body;
  try {
    let result;
    switch (resource) {
      case 'peluquerias':
        [result] = await pool.query('INSERT INTO peluqueria (nombre) VALUES (?)', [b.nombre]);
        return res.status(201).json({ id: result.insertId });
      case 'salones':
        [result] = await pool.query(
          `INSERT INTO sede (id_peluqueria, nombre_sede, direccion, ciudad, hora_apertura, hora_cierre, estado)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [b.id_peluqueria, b.nombre_sede, b.direccion, b.ciudad, b.hora_apertura, b.hora_cierre, b.estado || 'Activa']
        );
        return res.status(201).json({ id: result.insertId });
      case 'clientes':
        [result] = await pool.query(
          `INSERT INTO cliente (nom_clien, ape_clie, tipodoc, numdoc, tlf, correo)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [b.nom_clien, b.ape_clie, b.tipodoc || 'CC', b.numdoc, b.tlf, b.correo]
        );
        return res.status(201).json({ id: result.insertId });
      case 'categorias':
        [result] = await pool.query('INSERT INTO categoria (categoria) VALUES (?)', [b.categoria]);
        return res.status(201).json({ id: result.insertId });
      case 'fotos_sede':
        [result] = await pool.query('INSERT INTO fotospe (id_sede, fotos) VALUES (?, ?)', [b.id_sede, b.fotos]);
        return res.status(201).json({ id: result.insertId });
      case 'servicios':
        [result] = await pool.query(
          'INSERT INTO servicio (id_categ, servicio, precio_ser, durac_ser) VALUES (?, ?, ?, ?)',
          [b.id_categ, b.servicio, b.precio_ser, b.durac_ser]
        );
        return res.status(201).json({ id: result.insertId });
      case 'fotos_servicios':
        [result] = await pool.query('INSERT INTO fotosser (id_servicio, fotosser) VALUES (?, ?)', [b.id_servicio, b.fotosser]);
        return res.status(201).json({ id: result.insertId });
      case 'trabajadores':
        [result] = await pool.query(
          'INSERT INTO trabajador (id_sede, nom_tra, ape_trab, estado) VALUES (?, ?, ?, ?)',
          [b.id_sede, b.nom_tra, b.ape_trab, b.estado || 'Activo']
        );
        return res.status(201).json({ id: result.insertId });
      case 'trabajador_servicios':
        await pool.query(
          'INSERT INTO trabajador_servicio (id_trab, id_servicio) VALUES (?, ?)',
          [b.id_trab, b.id_servicio]
        );
        return res.status(201).json({ id: `${b.id_trab}-${b.id_servicio}` });
      case 'horarios':
        [result] = await pool.query(
          'INSERT INTO horario (fecha, hora_ini, hora_fin, estado) VALUES (?, ?, ?, ?)',
          [b.fecha, b.hora_ini, b.hora_fin, b.estado || 'Disponible']
        );
        return res.status(201).json({ id: result.insertId });
      case 'reservas':
        [result] = await pool.query(
          'INSERT INTO reserva (id_cliente, id_sede, fecha, Valor_total, estado) VALUES (?, ?, ?, ?, ?)',
          [b.id_cliente, b.id_sede, b.fecha, b.Valor_total ?? 0, b.estado || 'Pendiente']
        );
        return res.status(201).json({ id: result.insertId });
      case 'reserva_servicios':
        [result] = await pool.query(
          `INSERT INTO reserva_servicio (id_reserva, id_servicio, id_trab, id_hor, valor_servicio)
           VALUES (?, ?, ?, ?, ?)`,
          [b.id_reserva, b.id_servicio, b.id_trab, b.id_hor, b.valor_servicio]
        );
        return res.status(201).json({ id: result.insertId });
      default:
        return res.status(404).json({ mensaje: 'Recurso no encontrado' });
    }
  } catch (error) {
    console.error(`Error al crear en ${resource}:`, error);
    return res.status(500).json({ mensaje: error.sqlMessage || 'Error al crear el registro' });
  }
}

async function actualizar(req, res) {
  const { resource, id } = req.params;
  const b = req.body;
  try {
    switch (resource) {
      case 'peluquerias':
        await pool.query('UPDATE peluqueria SET nombre = ? WHERE id_peluqueria = ?', [b.nombre, id]);
        break;
      case 'salones':
        await pool.query(
          `UPDATE sede SET id_peluqueria = ?, nombre_sede = ?, direccion = ?, ciudad = ?, hora_apertura = ?, hora_cierre = ?, estado = ?
           WHERE id_sede = ?`,
          [b.id_peluqueria, b.nombre_sede, b.direccion, b.ciudad, b.hora_apertura, b.hora_cierre, b.estado, id]
        );
        break;
      case 'clientes':
        await pool.query(
          `UPDATE cliente SET nom_clien = ?, ape_clie = ?, tipodoc = ?, numdoc = ?, tlf = ?, correo = ?
           WHERE id_cliente = ?`,
          [b.nom_clien, b.ape_clie, b.tipodoc, b.numdoc, b.tlf, b.correo, id]
        );
        break;
      case 'categorias':
        await pool.query('UPDATE categoria SET categoria = ? WHERE id_categ = ?', [b.categoria, id]);
        break;
      case 'fotos_sede':
        await pool.query('UPDATE fotospe SET id_sede = ?, fotos = ? WHERE id_fotospe = ?', [b.id_sede, b.fotos, id]);
        break;
      case 'servicios':
        await pool.query(
          'UPDATE servicio SET id_categ = ?, servicio = ?, precio_ser = ?, durac_ser = ? WHERE id_servicio = ?',
          [b.id_categ, b.servicio, b.precio_ser, b.durac_ser, id]
        );
        break;
      case 'fotos_servicios':
        await pool.query(
          'UPDATE fotosser SET id_servicio = ?, fotosser = ? WHERE id_fotosser = ?',
          [b.id_servicio, b.fotosser, id]
        );
        break;
      case 'trabajadores':
        await pool.query(
          'UPDATE trabajador SET id_sede = ?, nom_tra = ?, ape_trab = ?, estado = ? WHERE id_trab = ?',
          [b.id_sede, b.nom_tra, b.ape_trab, b.estado, id]
        );
        break;
      case 'trabajador_servicios': {
        const [idTrabOld, idServOld] = String(id).split('-');
        await pool.query(
          'UPDATE trabajador_servicio SET id_trab = ?, id_servicio = ? WHERE id_trab = ? AND id_servicio = ?',
          [b.id_trab, b.id_servicio, idTrabOld, idServOld]
        );
        break;
      }
      case 'horarios':
        await pool.query(
          'UPDATE horario SET fecha = ?, hora_ini = ?, hora_fin = ?, estado = ? WHERE id_hor = ?',
          [b.fecha, b.hora_ini, b.hora_fin, b.estado, id]
        );
        break;
      case 'reservas':
        await pool.query(
          'UPDATE reserva SET id_cliente = ?, id_sede = ?, fecha = ?, Valor_total = ?, estado = ? WHERE id_reserva = ?',
          [b.id_cliente, b.id_sede, b.fecha, b.Valor_total, b.estado, id]
        );
        break;
      case 'reserva_servicios':
        await pool.query(
          `UPDATE reserva_servicio SET id_reserva = ?, id_servicio = ?, id_trab = ?, id_hor = ?, valor_servicio = ?
           WHERE id_reserva_servicio = ?`,
          [b.id_reserva, b.id_servicio, b.id_trab, b.id_hor, b.valor_servicio, id]
        );
        break;
      default:
        return res.status(404).json({ mensaje: 'Recurso no encontrado' });
    }
    return res.json({ mensaje: 'Registro actualizado' });
  } catch (error) {
    console.error(`Error al actualizar ${resource}:`, error);
    return res.status(500).json({ mensaje: error.sqlMessage || 'Error al actualizar el registro' });
  }
}

async function cambiarEstado(req, res) {
  const { resource, id } = req.params;
  const { estado } = req.body;
  try {
    switch (resource) {
      case 'salones':
        await pool.query('UPDATE sede SET estado = ? WHERE id_sede = ?', [estado, id]);
        break;
      case 'trabajadores':
        await pool.query('UPDATE trabajador SET estado = ? WHERE id_trab = ?', [estado, id]);
        break;
      case 'horarios':
        await pool.query('UPDATE horario SET estado = ? WHERE id_hor = ?', [estado, id]);
        break;
      case 'reservas':
        await pool.query('UPDATE reserva SET estado = ? WHERE id_reserva = ?', [estado, id]);
        break;
      default:
        return res.status(400).json({ mensaje: 'Este recurso no maneja estado' });
    }
    return res.json({ mensaje: 'Estado actualizado', estado });
  } catch (error) {
    console.error(`Error al cambiar estado en ${resource}:`, error);
    return res.status(500).json({ mensaje: error.sqlMessage || 'Error al cambiar estado' });
  }
}

async function eliminar(req, res) {
  const { resource, id } = req.params;
  try {
    switch (resource) {
      case 'peluquerias':
        await pool.query('DELETE FROM peluqueria WHERE id_peluqueria = ?', [id]);
        break;
      case 'salones':
        await pool.query('DELETE FROM sede WHERE id_sede = ?', [id]);
        break;
      case 'clientes':
        await pool.query('DELETE FROM cliente WHERE id_cliente = ?', [id]);
        break;
      case 'categorias':
        await pool.query('DELETE FROM categoria WHERE id_categ = ?', [id]);
        break;
      case 'fotos_sede':
        await pool.query('DELETE FROM fotospe WHERE id_fotospe = ?', [id]);
        break;
      case 'servicios':
        await pool.query('DELETE FROM servicio WHERE id_servicio = ?', [id]);
        break;
      case 'fotos_servicios':
        await pool.query('DELETE FROM fotosser WHERE id_fotosser = ?', [id]);
        break;
      case 'trabajadores':
        await pool.query('DELETE FROM trabajador WHERE id_trab = ?', [id]);
        break;
      case 'trabajador_servicios': {
        const [idTrab, idServ] = String(id).split('-');
        await pool.query('DELETE FROM trabajador_servicio WHERE id_trab = ? AND id_servicio = ?', [idTrab, idServ]);
        break;
      }
      case 'horarios':
        await pool.query('DELETE FROM horario WHERE id_hor = ?', [id]);
        break;
      case 'reservas':
        await pool.query('DELETE FROM reserva WHERE id_reserva = ?', [id]);
        break;
      case 'reserva_servicios':
        await pool.query('DELETE FROM reserva_servicio WHERE id_reserva_servicio = ?', [id]);
        break;
      default:
        return res.status(404).json({ mensaje: 'Recurso no encontrado' });
    }
    return res.json({ mensaje: 'Registro eliminado' });
  } catch (error) {
    console.error(`Error al eliminar en ${resource}:`, error);
    return res.status(500).json({
      mensaje: error.code === 'ER_ROW_IS_REFERENCED_2'
        ? 'No se puede eliminar porque tiene registros relacionados.'
        : error.sqlMessage || 'Error al eliminar el registro',
    });
  }
}

module.exports = {
  obtenerMetadata,
  overview,
  listar,
  crear,
  actualizar,
  cambiarEstado,
  eliminar,
};
