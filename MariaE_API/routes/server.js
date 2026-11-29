const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config(); // Cargar variables de entorno desde .env
const config = require('../config/config'); // Importa la configuración centralizada

const app = express();
const port = config.server_port || 10000; // Usar SERVER_PORT o 10000 por defecto
const frontEndPath = path.join(__dirname, '..', '..', 'Front-End');

// Middleware
app.use(cors());
app.use(helmet());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Establecer Content-Security-Policy
app.use((req, res, next) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://code.jquery.com https://cdn.jsdelivr.net https://stackpath.bootstrapcdn.com https://cdnjs.cloudflare.com; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://stackpath.bootstrapcdn.com https://cdnjs.cloudflare.com; font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com; frame-src 'self' https://www.google.com; connect-src 'self'"
  );
  next();
});

// Servir archivos estáticos desde el directorio 'Front-End'
app.use(express.static(frontEndPath));

// Importar y usar las rutas de post.js con el prefijo /api
const postRoutes = require('./post.js');
app.use('/api', postRoutes);

// Ruta para servir el archivo index.html desde su nueva ubicación
app.get('*', (req, res) => {
  res.sendFile(path.join(frontEndPath, 'html', 'index.html'));
});

// Conectar a la base de datos usando Sequelize
const sequelize = config.db;

sequelize.authenticate()
  .then(() => {
    console.log('Conectado a MariaDB usando Sequelize');
  })
  .catch(err => {
    console.error('No se pudo conectar a la base de datos:', err);
  });

// Iniciar el servidor
const server = app.listen(port, () => {
  console.log(`Servidor ejecutándose en http://localhost:${port}`);
});

// Manejo de eventos de cierre para liberar el puerto
function handleShutdown() {
  console.log('Cerrando servidor...');
  server.close(() => {
    console.log('Servidor cerrado.');
    process.exit(0);
  });
}

// Para manejar Ctrl+C
process.on('SIGINT', handleShutdown);
// Para manejar otras señales de terminación
process.on('SIGTERM', handleShutdown);

module.exports = app;
