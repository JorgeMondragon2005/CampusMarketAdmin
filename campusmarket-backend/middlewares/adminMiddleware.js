const jwt = require('jsonwebtoken');

const verifyAdmin = (req, res, next) => {
    // Tomamos el token del header Authorization
    const token = req.headers['authorization']?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'No se proporcionó token de acceso.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Guardamos { id, rol, email... }

        // Permitimos tanto 'ADMIN' como 'Administrador'
        if (req.user.rol === 'ADMIN' || req.user.rol === 'Administrador') {
            next(); // Es admin, continua
        } else {
            return res.status(403).json({ message: 'Acceso denegado: Se requieren permisos de Administrador.' });
        }
    } catch (error) {
        return res.status(401).json({ message: 'Token inválido o expirado.' });
    }
};

module.exports = { verifyAdmin };
