require('dotenv').config();
const { Client } = require('pg');

async function createAdmin() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();

        // 1. Check if it already exists
        const check = await client.query("SELECT * FROM usuario WHERE \"Email\" = 'admin@gmail.com'");
        if (check.rowCount > 0) {
            console.log('Admin ya existe en la base de datos, procediendo a promoverlo...');
        } else {
            console.log('Creando admin@gmail.com en la base de datos...');
            // Importar bcryptjs para la contraseña
            const bcrypt = require('bcryptjs');
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);

            await client.query(`
                INSERT INTO usuario ("Nombre", "Apellido_Paterno", "Apellido_Materno", "Email", "Contrasena", "Telefono", "Rol", "Estado_Cuenta", "Fecha_Registro")
                VALUES ('Super', 'Admin', 'Root', 'admin@gmail.com', $1, '5551234567', 'Comprador', 'Activa', NOW())
            `, [hashedPassword]);
        }

        // 2. Promote to Admin
        await client.query(`UPDATE usuario SET "Rol" = 'Administrador' WHERE "Email" = 'admin@gmail.com'`);
        console.log('✅ Cuenta Creada y Promovida.');
        console.log('Correo: admin@gmail.com');
        console.log('Contraseña: admin123');

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await client.end();
    }
}

createAdmin();
