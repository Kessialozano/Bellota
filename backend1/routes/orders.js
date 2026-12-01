// routes/orders.js — CRUD pedidos + cotizaciones mayoreo
const express  = require('express');
const { body, validationResult } = require('express-validator');
const Order    = require('../models/Order');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// ===== GET MY ORDERS (usuario autenticado) =====
router.get('/', protect, async (req, res, next) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const skip   = (Number(page) - 1) * Number(limit);
        const filter = req.user.role === 'admin' ? {} : { user: req.user.id };
        const orders = await Order.find(filter).skip(skip).limit(Number(limit)).sort('-createdAt');
        const total  = await Order.countDocuments(filter);
        res.json({ orders, total, page: Number(page), pages: Math.ceil(total/Number(limit)) });
    } catch (err) { next(err); }
});

// ===== GET ONE ORDER =====
router.get('/:id', protect, async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: 'Pedido no encontrado' });
        // Solo owner o admin puede ver
        if (req.user.role !== 'admin' && order.user?.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Sin permiso' });
        }
        res.json({ order });
    } catch (err) { next(err); }
});

// ===== CREATE ORDER (usuario autenticado) =====
router.post('/',
    protect,
    [
        body('items').isArray({ min: 1 }).withMessage('El pedido debe tener al menos un producto'),
        body('total').isFloat({ min: 0 }).withMessage('Total inválido')
    ],
    async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

            const { items, wholesale, subtotal, discount, total, notes } = req.body;
            const order = await Order.create({
                user: req.user.id,
                items, wholesale: !!wholesale,
                subtotal: subtotal || total,
                discount: discount || 0,
                total, notes,
                type: 'order'
            });
            res.status(201).json({ order, message: 'Pedido realizado con éxito' });
        } catch (err) { next(err); }
    }
);

// ===== UPDATE ORDER STATUS (admin) =====
router.put('/:id', protect, adminOnly,
    [body('status').optional().isIn(['pending','confirmed','shipped','delivered','cancelled'])],
    async (req, res, next) => {
        try {
            const order = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
            if (!order) return res.status(404).json({ message: 'Pedido no encontrado' });
            res.json({ order });
        } catch (err) { next(err); }
    }
);

// ===== DELETE ORDER (admin, soft-delete via status=cancelled) =====
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
    try {
        const order = await Order.findByIdAndUpdate(req.params.id, { status: 'cancelled' }, { new: true });
        if (!order) return res.status(404).json({ message: 'Pedido no encontrado' });
        res.json({ message: 'Pedido cancelado' });
    } catch (err) { next(err); }
});

// ===== WHOLESALE INQUIRY (público) =====
router.post('/wholesale',
    [
        body('name').trim().notEmpty().withMessage('Nombre requerido'),
        body('email').isEmail().normalizeEmail().withMessage('Correo inválido'),
        body('product').notEmpty().withMessage('Producto requerido')
    ],
    async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

            const { name, email, product, estimatedQty } = req.body;
            const inquiry = await Order.create({
                contactName:  name,
                contactEmail: email,
                items: [{ name: product, quantity: estimatedQty || 0, unitPrice: 0 }],
                subtotal: 0, total: 0,
                estimatedQty: estimatedQty || 0,
                type: 'wholesale_inquiry'
            });
            res.status(201).json({ message: 'Solicitud recibida. Te contactaremos en 24 hrs.', id: inquiry._id });
        } catch (err) { next(err); }
    }
);

module.exports = router;
