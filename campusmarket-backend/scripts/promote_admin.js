require('dotenv').config();
const { Client } = require('pg');

async function promoteAdmin() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        await client.query("UPDATE usuario SET \"Rol\" = 'Administrador' WHERE \"Email\" = 'daniela@gmail.com'");
        console.log("Daniela promovida a Administradora exitosamente.");
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await client.end();
    }
}

promoteAdmin();
