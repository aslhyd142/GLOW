const pool = require('../config/db');

const resourceConfig = {
  clientes: { table: 'cliente', primary: 'id_cliente' },
  peluquerias: { table: 'peluqueria', primary: 'id_peluqueria' },
  categorias: { table: 'categoria', primary: 'id_categ' },
  salones: { table: 'sede', primary: 'id_sede' },
  fotos_sede: { table: 'fotospe', primary: 'id_fotospe' },
  servicios: { table: 'servicio', primary: 'id_servicio' },
  fotos_servicios: { table: 'fotosser', primary: 'id_fotosser' },
  trabajadores: { table: 'trabajador', primary: 'id_trab' },
  trabajador_servicios: { table: 'trabajador_servicio', primary: null },
  horarios: { table: 'horario', primary: 'id_hor' },
  reservas: { table: 'reserva', primary: 'id_reserva' },
  reserva_servicios: { table: 'reserva_servicio', primary: 'id_reserva_servicio' },
};

async function getOverview(req, res) {
  try {
    const counts = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM sede'),
      pool.query('SELECT COUNT(*) AS total FROM cliente'),
      pool.query('SELECT COUNT(*) AS total FROM servicio'),
      pool.query('SELECT COUNT(*) AS total FROM trabajador'),
      pool.query('SELECT COUNT(*) AS total FROM reserva'),
    ]);
    return res.json({
      salones: counts[0][0][0].total,
      clientes: counts[1][0][0].total,
      servicios: counts[2][0][0].total,
      trabajadores: counts[3][0][0].total,
      reservas: counts[4][0][0].total,
    });
  } catch (error) {
    console.error('Error obteniendo resumen administrativo:', error);
    return res.status(500).json({ mensaje: 'No se pudo cargar el resumen administrativo.' });
  }
}

async function getResources(req, res) {
  const resources = {};

  try {
    for (const [name, config] of Object.entries(resourceConfig)) {
      const [columns] = await pool.query(`SHOW COLUMNS FROM \`${config.table}\``);
      const fields = columns
        .filter((column) => column.Field !== config.primary)
        .map((column) => ({
          name: column.Field,
          label: column.Field.replaceAll('_', ' '),
          type: column.Type.includes('date') && !column.Type.includes('datetime')
            ? 'date'
            : column.Type.includes('time')
              ? 'time'
              : column.Type.includes('decimal') || column.Type.includes('int')
                ? 'number'
                : 'text',
          required: column.Null === 'NO' && column.Default === null,
        }));

      resources[name] = {
        columns: [config.primary, ...fields.map((field) => field.name)].filter(Boolean),
        fields,
      };
    }

    return res.json({ resources, options: {} });
  } catch (error) {
    console.error('Error obteniendo recursos administrativos:', error);
    return res.status(500).json({ mensaje: 'No se pudieron cargar los recursos administrativos.' });
  }
}

async function listResource(req, res) {
  const config = resourceConfig[req.params.resource];
  if (!config) return res.status(404).json({ mensaje: 'Recurso administrativo no encontrado.' });

  try {
    const [rows] = await pool.query(`SELECT * FROM \`${config.table}\` LIMIT 500`);
    const data = rows.map((row) => ({
      ...row,
      id: config.primary ? row[config.primary] : JSON.stringify(row),
    }));
    return res.json(data);
  } catch (error) {
    console.error('Error listando recurso administrativo:', error);
    return res.status(500).json({ mensaje: 'No se pudieron cargar los registros.' });
  }
}

async function createResource(req, res) {
  const config = resourceConfig[req.params.resource];
  if (!config) return res.status(404).json({ mensaje: 'Recurso administrativo no encontrado.' });

  try {
    const [columns] = await pool.query(`SHOW COLUMNS FROM \`${config.table}\``);
    const editable = columns
      .filter((column) => column.Field !== config.primary && column.Extra !== 'auto_increment')
      .map((column) => column.Field)
      .filter((name) => Object.prototype.hasOwnProperty.call(req.body, name));

    if (!editable.length) return res.status(400).json({ mensaje: 'No se proporcionaron datos válidos.' });

    await pool.query(
      `INSERT INTO \`${config.table}\` (${editable.map((name) => `\`${name}\``).join(', ')}) VALUES (${editable.map(() => '?').join(', ')})`,
      editable.map((name) => req.body[name] === '' ? null : req.body[name])
    );
    return res.status(201).json({ mensaje: 'Registro creado.' });
  } catch (error) {
    console.error('Error creando recurso administrativo:', error);
    return res.status(400).json({ mensaje: error.sqlMessage || 'No se pudo crear el registro.' });
  }
}

async function updateResource(req, res) {
  const config = resourceConfig[req.params.resource];
  if (!config?.primary) return res.status(404).json({ mensaje: 'Este recurso no admite edición por identificador.' });

  try {
    const [columns] = await pool.query(`SHOW COLUMNS FROM \`${config.table}\``);
    const editable = columns
      .filter((column) => column.Field !== config.primary)
      .map((column) => column.Field)
      .filter((name) => Object.prototype.hasOwnProperty.call(req.body, name));

    if (!editable.length) return res.status(400).json({ mensaje: 'No se proporcionaron datos válidos.' });

    await pool.query(
      `UPDATE \`${config.table}\` SET ${editable.map((name) => `\`${name}\` = ?`).join(', ')} WHERE \`${config.primary}\` = ?`,
      [...editable.map((name) => req.body[name] === '' ? null : req.body[name]), req.params.id]
    );
    return res.json({ mensaje: 'Registro actualizado.' });
  } catch (error) {
    console.error('Error actualizando recurso administrativo:', error);
    return res.status(400).json({ mensaje: error.sqlMessage || 'No se pudo actualizar el registro.' });
  }
}

async function deleteResource(req, res) {
  const config = resourceConfig[req.params.resource];
  if (!config) return res.status(404).json({ mensaje: 'Recurso administrativo no encontrado.' });

  try {
    if (!config.primary) return res.status(400).json({ mensaje: 'Este recurso no tiene identificador único.' });
    await pool.query(`DELETE FROM \`${config.table}\` WHERE \`${config.primary}\` = ?`, [req.params.id]);
    return res.json({ mensaje: 'Registro eliminado.' });
  } catch (error) {
    console.error('Error eliminando recurso administrativo:', error);
    return res.status(409).json({ mensaje: 'No se puede eliminar el registro porque tiene datos relacionados.' });
  }
}

async function listReservations(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT r.id_reserva AS id, r.fecha, r.estado,
              CONCAT(c.nom_clien, ' ', c.ape_clie) AS cliente
       FROM reserva r
       JOIN cliente c ON c.id_cliente = r.id_cliente
       ORDER BY r.fecha DESC
       LIMIT 100`
    );
    return res.json(rows);
  } catch (error) {
    console.error('Error listando reservas:', error);
    return res.status(500).json({ mensaje: 'No se pudieron cargar las reservas.' });
  }
}

module.exports = {
  getOverview,
  getResources,
  listResource,
  createResource,
  updateResource,
  deleteResource,
  listReservations,
};
