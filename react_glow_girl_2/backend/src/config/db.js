// Configura y exporta un pool de conexiones hacia mysql
//Un pool es un grupo de conexiones que se reutlizan en cada
//consulta en lugar de abrir y cerrar una conexión nueva cada vez
//eso hace que la apliccion responda mas rapido

//Mysql2/promise nos permite usar async/await en las consultas
//en lugar de trabajar callbacks

const mysql = require('mysql2/promise');

// Cargamos las variables definidas en el archivo .env
// (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME)
require('dotenv').config();

//createPool crea un conjunto de conexiones reutilizables
const pool = mysql.createPool({
host: process.env.DB_HOST || '127.0.0.1',
port: Number(process.env.DB_PORT || 3306),
user: process.env.DB_USER || 'root',
password: process.env.DB_PASSWORD || '',
database: process.env.DB_NAME || 'glow_girl',
waitForConnections: true,//si no hay conexiones libres
connectionLimit: 10, //maximo de conexiones simultaneas
queueLimit: 0, //sin limite de conexiones en espera
});

// Exportamos el pool para poder hacer pool.query desde
//cualquier controlador
module.exports = pool;