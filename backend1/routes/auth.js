// routes/auth.js — Autenticación JWT (registro, login, perfil, CRUD usuarios admin)
const express  = require('express');
const jwt      = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User     = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

function signToken(user) {
    return jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET || 'bellota_secret',
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
}

// ===== REGISTER =====
router.post('/register',
    [
        body('name').trim().notEmpty().withMessage('Nombre requerido'),
        body('email').isEmail().normalizeEmail().withMessage('Correo inválido'),
        body('password').isLength({ min: 6 }).withMessage('Mín. 6 caracteres'),
        body('role').optional().isIn(['user','admin']).withMessage('Rol inválido')
    ],
    async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

            const { name, email, password, role } = req.body;
            const existing = await User.findOne({ email });
            if (existing) return res.status(409).json({ message: 'El correo ya está registrado' });

            const user  = await User.create({ name, email, password, role: role || 'user' });
            const token = signToken(user);

            res.status(201).json({ token, user: user.toSafeObject() });
        } catch (err) { next(err); }
    }
);

// ===== LOGIN =====
router.post('/login',
    [
        body('email').isEmail().normalizeEmail(),
        body('password').notEmpty()
    ],
    async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) return res.status(400).json({ message: 'Datos inválidos' });

            const { email, password } = req.body;
            const user = await User.findOne({ email, active: true }).select('+password');
            if (!user || !(await user.comparePassword(password))) {
                return res.status(401).json({ message: 'Credenciales incorrectas' });
            }

            const token = signToken(user);
            res.json({ token, user: user.toSafeObject() });
        } catch (err) { next(err); }
    }
);

// ===== PROFILE (protegido) =====
router.get('/profile', protect, async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
        res.json({ user: user.toSafeObject() });
    } catch (err) { next(err); }
});

// ===== UPDATE PROFILE =====
router.put('/profile', protect,
    [
        body('name').optional().trim().notEmpty(),
        body('email').optional().isEmail().normalizeEmail()
    ],
    async (req, res, next) => {
        try {
            const { name, email } = req.body;
            const update = {};
            if (name)  update.name  = name;
            if (email) update.email = email;

            const user = await User.findByIdAndUpdate(req.user.id, update, { new: true, runValidators: true });
            res.json({ user: user.toSafeObject() });
        } catch (err) { next(err); }
    }
);

// ===== ADMIN: LIST USERS =====
router.get('/users', protect, adminOnly, async (req, res, next) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const skip  = (page - 1) * limit;
        const users = await User.find({ active: true }).skip(skip).limit(Number(limit)).sort('-createdAt');
        const total = await User.countDocuments({ active: true });
        res.json({ users, total, page: Number(page), pages: Math.ceil(total/limit) });
    } catch (err) { next(err); }
});

// ===== ADMIN: DELETE USER =====
router.delete('/users/:id', protect, adminOnly, async (req, res, next) => {
    try {
        await User.findByIdAndUpdate(req.params.id, { active: false });
        res.json({ message: 'Usuario desactivado' });
    } catch (err) { next(err); }
});

module.exports = router;
