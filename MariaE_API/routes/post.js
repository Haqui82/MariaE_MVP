const express = require('express');
const router = express.Router();
const sequelize = require('../config/db'); // Ajusta la ruta según la ubicación de tu archivo db.js

// Ruta para crear cliente
router.post('/create', async (req, res) => {
  const body = req.body || {};
  const { fullName, doc_type, doc_num, email, phone, address, password, confirmPassword } = body;
  const requiredFields = {
    fullName,
    doc_type,
    doc_num,
    email,
    phone,
    address,
    password,
    confirmPassword
  };
  const missingField = Object.keys(requiredFields).find(
    field => typeof requiredFields[field] !== 'string' || requiredFields[field].trim() === ''
  );

  if (missingField) {
    return res.status(400).json({
      success: false,
      field: missingField,
      message: 'este campo es obligatorio.'
    });
  }

  const cleanFullName = fullName.trim();
  const cleanDocType = doc_type.trim();
  const cleanDocNum = doc_num.trim();
  const cleanEmail = email.trim();
  const cleanPhone = phone.trim();
  const cleanAddress = address.trim();

  if (!/^[\p{L}]+(?:[\s'-][\p{L}]+)*$/u.test(cleanFullName)) {
    return res.status(400).json({
      success: false,
      field: 'fullName',
      message: 'usa solo letras, espacios, apóstrofes o guiones.'
    });
  }

  if (!['1', '2', '3', '4'].includes(cleanDocType)) {
    return res.status(400).json({
      success: false,
      field: 'doc_type',
      message: 'selecciona uno de los tipos de documento disponibles.'
    });
  }

  if (!/^[0-9]+$/.test(cleanDocNum)) {
    return res.status(400).json({
      success: false,
      field: 'doc_num',
      message: 'usa solo números (0-9), sin espacios ni signos.'
    });
  }

  if (!/^[0-9]+$/.test(cleanPhone)) {
    return res.status(400).json({
      success: false,
      field: 'phone',
      message: 'usa solo números (0-9), sin espacios ni signos.'
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({
      success: false,
      field: 'email',
      message: 'usa el formato nombre@dominio.com; el dominio debe incluir un punto.'
    });
  }

  if (!/^[\p{L}\p{N}\s.,#/-]+$/u.test(cleanAddress)) {
    return res.status(400).json({
      success: false,
      field: 'address',
      message: 'usa letras, números, espacios o los signos . , # / -.'
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      field: 'confirmPassword',
      message: 'no coincide con la contraseña.'
    });
  }

  try {
    const [existingClients] = await sequelize.query(
      'SELECT 1 FROM clientes WHERE num_doc_cliente = ? LIMIT 1',
      { replacements: [cleanDocNum] }
    );

    if (existingClients.length > 0) {
      return res.status(409).json({
        success: false,
        field: 'doc_num',
        message: 'Ya existe un usuario registrado con ese número de documento'
      });
    }

    await sequelize.query(
      `INSERT INTO clientes (id_tipo_documento, nombre_cliente, dirección_cliente, celular_cliente, password_cliente, num_doc_cliente, email_cliente) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      {
        replacements: [cleanDocType, cleanFullName, cleanAddress, cleanPhone, password, cleanDocNum, cleanEmail]
      }
    );
    res.status(201).json({ success: true, message: 'Registro exitoso' }); // Envía una respuesta de éxito
  } catch (error) {
    if (error.original && error.original.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        field: 'doc_num',
        message: 'Ya existe un usuario registrado con ese número de documento'
      });
    }

    console.error(error); // Registra cualquier error en la consola
    res.status(500).json({ success: false, message: 'Error en el registro', error: error.message }); // Envía una respuesta de error
  }
});

router.post('/contactos', async (req, res) => {
  const { nombre, email, telefono, mensaje } = req.body || {};
  const values = [nombre, email, telefono, mensaje];

  if (values.some(value => typeof value !== 'string' || value.trim() === '')) {
    return res.status(400).json({
      success: false,
      message: 'Todos los campos son obligatorios'
    });
  }

  const [cleanNombre, cleanEmail, cleanTelefono, cleanMensaje] = values.map(value => value.trim());

  if (cleanNombre.length > 100) {
    return res.status(400).json({
      success: false,
      message: 'El nombre no puede superar los 100 caracteres'
    });
  }

  if (cleanEmail.length > 150 || !/^[^\s@]+@[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Verifica que el correo electrónico sea válido y no supere los 150 caracteres'
    });
  }

  if (cleanTelefono.length > 20) {
    return res.status(400).json({
      success: false,
      message: 'El teléfono no puede superar los 20 caracteres'
    });
  }

  try {
    await sequelize.query(
      'INSERT INTO contactos (nombre, email, telefono, mensaje) VALUES (?, ?, ?, ?)',
      { replacements: [cleanNombre, cleanEmail, cleanTelefono, cleanMensaje] }
    );
    res.status(201).json({ success: true, message: 'Mensaje enviado correctamente' });
  } catch (error) {
    console.error('Error al guardar el mensaje de contacto:', error);
    res.status(500).json({
      success: false,
      message: 'No se pudo enviar el mensaje. Inténtalo de nuevo más tarde.'
    });
  }
});

router.post('/notificaciones', async (req, res) => {
  const body = req.body || {};
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const nombre = body.nombre == null
    ? null
    : typeof body.nombre === 'string'
      ? body.nombre.trim()
      : undefined;

  if (!email || !/^[^\s@]+@[^\s@]+$/.test(email) || email.length > 150) {
    return res.status(400).json({
      success: false,
      message: 'Ingresa un correo electrónico válido de máximo 150 caracteres'
    });
  }

  if (nombre === undefined || (nombre && nombre.length > 100)) {
    return res.status(400).json({
      success: false,
      message: 'El nombre no puede superar los 100 caracteres'
    });
  }

  try {
    await sequelize.query(
      `INSERT INTO notificaciones (email, nombre, estado)
       VALUES (?, ?, 'activo')
       ON DUPLICATE KEY UPDATE
         nombre = COALESCE(VALUES(nombre), nombre),
         estado = 'activo',
         fecha_actualizacion = CURRENT_TIMESTAMP`,
      { replacements: [email, nombre || null] }
    );
    res.status(200).json({ success: true, message: 'Suscripción a notificaciones activada' });
  } catch (error) {
    console.error('Error al guardar la suscripción a notificaciones:', error);
    res.status(500).json({
      success: false,
      message: 'No se pudo completar la suscripción. Inténtalo de nuevo más tarde.'
    });
  }
});


// Función para crear una entrada en cualquier tabla
async function createEntry(table, columns, values) {
  const columnsStr = columns.join(', ');
  const placeholders = columns.map(() => '?').join(', ');
  const sql = `INSERT INTO ${table} (${columnsStr}) VALUES (${placeholders})`;
  const result = await sequelize.query(sql, { replacements: values });
  return result;
}

// Función para obtener todas las entradas de cualquier tabla
async function getEntries(table) {
  const sql = `SELECT * FROM ${table}`;
  const [rows] = await sequelize.query(sql);
  return rows;
}

// Función para obtener una entrada por ID de cualquier tabla
async function getEntryById(table, idColumn, id) {
  const sql = `SELECT * FROM ${table} WHERE ${idColumn} = ?`;
  const [rows] = await sequelize.query(sql, { replacements: [id] });
  return rows[0];
}

// Función para actualizar una entrada por ID en cualquier tabla
async function updateEntryById(table, idColumn, id, columns, values) {
  const updates = columns.map(column => `${column} = ?`).join(', ');
  const sql = `UPDATE ${table} SET ${updates} WHERE ${idColumn} = ?`;
  const result = await sequelize.query(sql, { replacements: [...values, id] });
  return result;
}

// Función para eliminar una entrada por ID de cualquier tabla
async function deleteEntryById(table, idColumn, id) {
  const sql = `DELETE FROM ${table} WHERE ${idColumn} = ?`;
  const result = await sequelize.query(sql, { replacements: [id] });
  return result;
}

// Definir los endpoint para las rutas CRUD

router.get('/entries/:table', async (req, res) => {
  try {
    const { table } = req.params;
    const entries = await getEntries(table);
    res.json(entries);
  } catch (error) {
    res.status(500).send('Error al obtener las entradas');
  }
});

router.get('/entry/:table/:idColumn/:id', async (req, res) => {
  try {
    const { table, idColumn, id } = req.params;
    const entry = await getEntryById(table, idColumn, id);
    if (entry) {
      res.json(entry);
    } else {
      res.status(404).send('Entrada no encontrada');
    }
  } catch (error) {
    res.status(500).send('Error al obtener la entrada');
  }
});

router.put('/update/:table/:idColumn/:id', async (req, res) => {
  try {
    const { table, idColumn, id } = req.params;
    const { columns, values } = req.body;
    const result = await updateEntryById(table, idColumn, id, columns, values);
    res.json(result);
  } catch (error) {
    res.status(500).send('Error al actualizar la entrada');
  }
});

router.delete('/delete/:table/:idColumn/:id', async (req, res) => {
  try {
    const { table, idColumn, id } = req.params;
    const result = await deleteEntryById(table, idColumn, id);
    res.json(result);
  } catch (error) {
    res.status(500).send('Error al eliminar la entrada');
  }
});

module.exports = router; 