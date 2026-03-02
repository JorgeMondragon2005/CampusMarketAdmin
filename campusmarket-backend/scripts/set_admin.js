require('dotenv').config();
const { Client } = require('pg');

async function setAdmin() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log('Buscando al usuario admin@gmail.com...');

        const res = await client.query(`UPDATE usuario SET "Rol" = 'Administrador' WHERE "Email" = 'admin@gmail.com' RETURNING "Nombre", "Email", "Rol"`);

        if (res.rows.length > 0) {
            console.log(`✅ ¡Éxito! El usuario ${res.rows[0].Nombre} (${res.rows[0].Email}) ahora tiene el rol: ${res.rows[0].Rol}`);
        } else {
            console.log('❌ No se encontró el correo admin@gmail.com en la base de datos.');
        }

    } catch (err) {
        console.error('Error al actualizar:', err);
    } finally {
        await client.end();
    }
}

setAdmin();
