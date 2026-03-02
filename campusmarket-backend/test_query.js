require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: (process.env.DATABASE_URL || '').trim(),
    ssl: { rejectUnauthorized: false }
});

pool.query('SELECT "ID_Producto", "Nombre", "Imagen_URL" FROM "Productos" ORDER BY "ID_Producto" DESC LIMIT 5')
    .then(res => {
        console.table(res.rows);
    })
    .catch(console.error)
    .finally(() => pool.end());
