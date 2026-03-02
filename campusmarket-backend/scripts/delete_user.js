const { pool } = require('../config/database');

async function deleteUser(email) {
    if (!email) {
        console.error('Por favor, proporciona un correo.');
        process.exit(1);
    }

    try {
        console.log(`Eliminando usuario con correo: ${email}...`);

        // Use exact quotes for case-sensitive PostgreSQL column names
        const result = await pool.query('DELETE FROM usuario WHERE "Email" = $1 RETURNING *', [email]);

        if (result.rowCount > 0) {
            console.log(`✅ Usuario ${email} eliminado exitosamente del sistema.`);
        } else {
            console.log(`⚠️ No se encontró ningún usuario con el correo: ${email}`);
        }
    } catch (error) {
        console.error('❌ Error al eliminar el usuario:', error.message);
    } finally {
        process.exit(0);
    }
}

const targetEmail = process.argv[2];
deleteUser(targetEmail);
