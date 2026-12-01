// middleware/auth.js — Verificación JWT + control de roles
const jwt  = require('jsonwebtoken');
const User = require('../models/User');

// Verificar token JWT y adjuntar usuario al request
async function protect(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Autenticación requerida' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'bellota_secret');

        // Buscar usuario activo (evita tokens de usuarios eliminados)
        const user = await User.findById(decoded.id).select('-password');
        if (!user || !user.active) {
            return res.status(401).json({ message: 'Token inválido o usuario inactivo' });
        }

        req.user = user;
        next();
    } catch (err) {
        if (err.name === 'JsonWebTokenError') return res.status(401).json({ message: 'Token inválido' });
        if (err.name === 'TokenExpiredError') return res.status(401).json({ message: 'Token expirado. Inicia sesión de nuevo.' });
        next(err);
    }
}

// Solo administradores
function adminOnly(req, res, next) {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Permiso insuficiente. Se requiere rol administrador.' });
    }
    next();
}

module.exports = { protect, adminOnly };
