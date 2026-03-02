require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs');

const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function main() {
    try {
        await client.connect();
        const res = await client.query('SELECT "ID_Producto", "Nombre", "Imagen_URL" FROM producto ORDER BY "ID_Producto" DESC LIMIT 10');
        fs.writeFileSync('images_out.json', JSON.stringify(res.rows, null, 2));
    } catch (err) {
        console.error(err);
    } finally {
        await client.end();
    }
}
main();
