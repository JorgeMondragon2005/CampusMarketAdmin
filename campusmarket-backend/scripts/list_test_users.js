const { pool } = require('../config/database');

async function listUsers() {
    try {
        const { rows } = await pool.query('SELECT "Email" FROM usuario WHERE "Email" LIKE \'%prueba%\'');
        console.log('Usuarios encontrados:', rows);
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

listUsers();
