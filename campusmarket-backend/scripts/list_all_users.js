const fs = require('fs');
const { pool } = require('../config/database');

async function listAllUsers() {
    try {
        const { rows } = await pool.query('SELECT "Nombre", "Email", "Rol" FROM usuario');
        const output = rows.map(r => `${r.Nombre} | ${r.Email} | ${r.Rol}`).join('\n');
        fs.writeFileSync('users_output_utf8.txt', output, 'utf8');
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

listAllUsers();
