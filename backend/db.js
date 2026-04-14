const mysql = require('mysql2');

// Configuración de la conexión
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',      // Tu usuario de MySQL
    password: '123456',  // ⚠️ IMPORTANTE: CAMBIA ESTO POR TU CONTRASEÑA REAL DE MYSQL
    database: 'matriculas'
});

connection.connect((error) => {
    if (error) {
        console.error('Error conectando a la BD:', error);
        return;
    }
    console.log('Conectado exitosamente a la Base de Datos matriculas');
});

module.exports = connection;