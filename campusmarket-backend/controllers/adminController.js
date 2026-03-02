const { pool } = require('../config/database');

/**
 * Endpoint: GET /api/admin/users
 * Returns a list of all users
 */
exports.getAllUsers = async (req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT "ID_Usuario", "Nombre", "Apellido_Paterno", "Email", "Telefono", "Rol", "Fecha_Registro"
            FROM usuario
            ORDER BY "Fecha_Registro" DESC
        `);
        res.status(200).json(rows);
    } catch (error) {
        console.error('Error in /admin/users:', error);
        res.status(500).json({ message: 'Error fetching users.' });
    }
};

/**
 * Endpoint: GET /api/admin/stats
 * Returns simple metrics like total users, total buyers, total sellers
 */
exports.getStats = async (req, res) => {
    try {
        // Example: Total Users
        const usersCountRes = await pool.query('SELECT COUNT(*) FROM usuario');
        const rolesCountRes = await pool.query('SELECT "Rol", COUNT(*) FROM usuario GROUP BY "Rol"');

        // Construct the stats object
        const stats = {
            totalUsers: parseInt(usersCountRes.rows[0].count, 10),
            roleDistribution: {}
        };

        rolesCountRes.rows.forEach(r => {
            stats.roleDistribution[r.Rol] = parseInt(r.count, 10);
        });

        res.status(200).json(stats);
    } catch (error) {
        console.error('Error in /admin/stats:', error);
        res.status(500).json({ message: 'Error fetching stats.' });
    }
};

exports.getReports = async (req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT r.*, 
                   e."Nombre" AS "Emisor_Nombre", e."Email" AS "Emisor_Email",
                   rec."Nombre" AS "Receptor_Nombre", rec."Email" AS "Receptor_Email"
            FROM reporte r
            LEFT JOIN usuario e ON r."ID_Emisor" = e."ID_Usuario"
            LEFT JOIN usuario rec ON r."ID_Receptor" = rec."ID_Usuario"
            ORDER BY r."Fecha_Creacion" DESC
        `);
        res.status(200).json(rows);
    } catch (err) {
        console.error('Error in /admin/reports:', err);
        res.status(500).json({ message: 'Error fetching reports.' });
    }
};

exports.getRatings = async (req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT cp.*, 
                   p."Nombre" AS "Producto_Nombre",
                   v."Nombre" AS "Vendedor_Nombre", v."Email" AS "Vendedor_Email",
                   c."Nombre" AS "Comprador_Nombre", c."Email" AS "Comprador_Email"
            FROM calificacion_producto cp
            LEFT JOIN producto p ON cp."ID_Producto" = p."ID_Producto"
            LEFT JOIN vendedor ven ON p."ID_Vendedor" = ven."ID_Vendedor"
            LEFT JOIN usuario v ON ven."ID_Usuario" = v."ID_Usuario"
            LEFT JOIN usuario c ON cp."ID_Usuario" = c."ID_Usuario"
            ORDER BY cp."Fecha" DESC
        `);
        res.status(200).json(rows);
    } catch (err) {
        console.error('Error in /admin/ratings:', err);
        res.status(500).json({ message: 'Error fetching ratings.' });
    }
};

exports.getUserDetails = async (req, res) => {
    try {
        const id = req.params.id;
        const { rows } = await pool.query(`
            SELECT "ID_Usuario", "Nombre", "Apellido_Paterno", "Apellido_Materno", "Email", "Telefono", "Rol", "Imagen_URL", "Fecha_Registro"
            FROM usuario
            WHERE "ID_Usuario" = $1
        `, [id]);

        if (rows.length === 0) return res.status(404).json({ message: 'User not found' });
        res.status(200).json(rows[0]);
    } catch (err) {
        console.error('Error in /admin/users/:id:', err);
        res.status(500).json({ message: 'Error fetching user details.' });
    }
};

exports.getUserProducts = async (req, res) => {
    try {
        const id = req.params.id; // ID_Usuario
        const result = await pool.query(`
            SELECT p.* 
            FROM producto p
            JOIN vendedor v ON p."ID_Vendedor" = v."ID_Vendedor"
            WHERE v."ID_Usuario" = $1 AND p."Activo" = true
            ORDER BY p."Fecha_Creacion" DESC
        `, [id]);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error('Error in /admin/users/:id/products:', err);
        res.status(500).json({ message: 'Error fetching user products.' });
    }
};

exports.getUserPurchases = async (req, res) => {
    try {
        const id = req.params.id;
        const { rows } = await pool.query(`
            SELECT p.*, v."Nombre" AS "Vendedor_Nombre", v."Email" AS "Vendedor_Email"
            FROM pedido p
            LEFT JOIN usuario v ON p."ID_Vendedor" = v."ID_Usuario"
            WHERE p."ID_Comprador" = $1
            ORDER BY p."Fecha_Creacion" DESC
        `, [id]);

        // As a nice to have, we could fetch details, but simple order history is enough for now
        res.status(200).json(rows);
    } catch (err) {
        console.error('Error in /admin/users/:id/purchases:', err);
        res.status(500).json({ message: 'Error fetching user purchases.' });
    }
};

exports.getUserSales = async (req, res) => {
    try {
        const id = req.params.id;
        const { rows } = await pool.query(`
            SELECT p.*, c."Nombre" AS "Comprador_Nombre", c."Email" AS "Comprador_Email"
            FROM pedido p
            LEFT JOIN usuario c ON p."ID_Comprador" = c."ID_Usuario"
            JOIN vendedor v ON p."ID_Vendedor" = v."ID_Vendedor"
            WHERE v."ID_Usuario" = $1
            ORDER BY p."Fecha_Creacion" DESC
        `, [id]);
        res.status(200).json(rows);
    } catch (err) {
        console.error('Error in /admin/users/:id/sales:', err);
        res.status(500).json({ message: 'Error fetching user sales.' });
    }
};

exports.suspendUser = async (req, res) => {
    try {
        const id = req.params.id;
        const days = 3; // Suspend for 3 days

        // 1. Update user state
        const updateRes = await pool.query(`
            UPDATE usuario 
            SET "Estado_Cuenta" = 'Suspendida',
                "Fecha_Suspension_Fin" = NOW() + INTERVAL '${days} days'
            WHERE "ID_Usuario" = $1
            RETURNING "Email"
        `, [id]);

        if (updateRes.rowCount === 0) {
            return res.status(404).json({ message: 'Usuario no encontrado.' });
        }

        // 2. Insert Official Notification
        const msg = `Atención: Tu cuenta ha sido suspendida temporalmente por ${days} días por violar las normas comerciales de CampusMarket. Durante este tiempo no podrás realizar operaciones. Comunícate con soporte si crees que esto es un error.`;
        await pool.query(`
            INSERT INTO notificacion ("ID_Usuario", "Tipo", "Mensaje", "Leido", "Fecha")
            VALUES ($1, 'Sistema', $2, false, NOW())
        `, [id, msg]);

        res.status(200).json({ message: 'Usuario suspendido exitosamente.' });
    } catch (err) {
        console.error('Error in /admin/users/:id/suspend:', err);
        res.status(500).json({ message: 'Error al suspender al usuario.' });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const id = req.params.id;
        // Soft delete
        const updateRes = await pool.query(`
            UPDATE usuario 
            SET "Estado_Cuenta" = 'Eliminada',
                "Contrasena" = 'LOCKED_' || "Contrasena"
            WHERE "ID_Usuario" = $1
        `, [id]);

        if (updateRes.rowCount === 0) {
            return res.status(404).json({ message: 'Usuario no encontrado.' });
        }
        res.status(200).json({ message: 'Usuario eliminado permanentemente del sistema.' });
    } catch (err) {
        console.error('Error in DELETE /admin/users/:id:', err);
        res.status(500).json({ message: 'Error al eliminar al usuario.' });
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        const id = req.params.id;

        // Emplearemos soft-delete para no romper compras anteriores usando la columna 'Activo'
        const deleteRes = await pool.query(`
            UPDATE producto 
            SET "Activo" = false 
            WHERE "ID_Producto" = $1
        `, [id]);

        if (deleteRes.rowCount === 0) {
            return res.status(404).json({ message: 'Producto no encontrado.' });
        }
        res.status(200).json({ message: 'Producto eliminado (ocultado) exitosamente.' });
    } catch (err) {
        console.error('Error in DELETE /admin/products/:id:', err);
        res.status(500).json({ message: 'Error al eliminar el producto.' });
    }
};

exports.updateReportStatus = async (req, res) => {
    try {
        const id = req.params.id;
        const { status } = req.body;

        const validStatuses = ['Pendiente', 'En Revision', 'Resuelto', 'Rechazado'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Estado inválido.' });
        }

        const updateRes = await pool.query(`
            UPDATE reporte 
            SET "Estado" = $1 
            WHERE "ID_Reporte" = $2
            RETURNING "ID_Emisor", "Motivo"
        `, [status, id]);

        if (updateRes.rowCount === 0) {
            return res.status(404).json({ message: 'Reporte no encontrado.' });
        }

        // Enviar notificación automática al denunciante
        const idEmisor = updateRes.rows[0].ID_Emisor;
        const motivo = updateRes.rows[0].Motivo;
        const msg = `El estado de tu reporte por '${motivo}' ha sido actualizado por Administración a: ${status}.`;

        await pool.query(`
            INSERT INTO notificacion ("ID_Usuario", "Tipo", "Mensaje", "Leido", "Fecha")
            VALUES ($1, 'Sistema', $2, false, NOW())
        `, [idEmisor, msg]);

        res.status(200).json({ message: `Estado del reporte actualizado a ${status}.` });
    } catch (err) {
        console.error('Error in PUT /admin/reports/:id/status:', err);
        res.status(500).json({ message: 'Error al actualizar el estado del reporte.' });
    }
};
