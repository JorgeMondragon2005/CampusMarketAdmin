require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: (process.env.DATABASE_URL || '').trim(),
    ssl: { rejectUnauthorized: false }
});

pool.query('SELECT "ID_Producto", "Nombre", "Activo", "ID_Vendedor" FROM producto ORDER BY "ID_Producto" DESC')
    .then(res => console.log(JSON.stringify(res.rows, null, 2)))
    .catch(console.error)
    .finally(() => pool.end());
