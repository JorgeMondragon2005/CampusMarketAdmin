require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs');

async function checkUser() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        const res = await client.query(`
            SELECT "ID_Usuario", "Email", "Nombre", "Rol", "Estado_Cuenta"
            FROM usuario
        `);
        fs.writeFileSync('scripts/users_output.json', JSON.stringify(res.rows, null, 2));
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await client.end();
    }
}

checkUser();
