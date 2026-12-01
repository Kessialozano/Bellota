// middleware/errorHandler.js — Manejador global de errores
function errorHandler(err, req, res, next) {
    console.error('❌ Error:', err.message);
    if (process.env.NODE_ENV === 'development') console.error(err.stack);

    // Mongoose duplicate key
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue || {})[0] || 'campo';
        return res.status(409).json({ message: `El ${field} ya está registrado` });
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const msg = Object.values(err.errors).map(e => e.message).join(', ');
        return res.status(400).json({ message: msg });
    }

    // Mongoose CastError (ID inválido)
    if (err.name === 'CastError') {
        return res.status(400).json({ message: 'ID inválido' });
    }

    // JWT errors handled in auth middleware; fallback here
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({ message: 'Token inválido' });
    }

    res.status(err.status || 500).json({
        message: err.message || 'Error interno del servidor'
    });
}

module.exports = errorHandler;
