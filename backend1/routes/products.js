// routes/products.js — CRUD productos (público GET, admin POST/PUT/DELETE)
const express  = require('express');
const { body, validationResult } = require('express-validator');
const Product  = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// ===== GET ALL PRODUCTS (público, con filtro y paginación) =====
router.get('/', async (req, res, next) => {
    try {
        const { category, page = 1, limit = 20, search } = req.query;
        const filter = { active: true };
        if (category && category !== 'all') filter.category = category;
        if (search) filter.name = { $regex: search, $options: 'i' };

        const skip     = (Number(page) - 1) * Number(limit);
        const products = await Product.find(filter).skip(skip).limit(Number(limit)).sort('-createdAt');
        const total    = await Product.countDocuments(filter);

        res.json({ products, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
    } catch (err) { next(err); }
});

// ===== GET ONE PRODUCT =====
router.get('/:id', async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product || !product.active) return res.status(404).json({ message: 'Producto no encontrado' });
        res.json({ product });
    } catch (err) { next(err); }
});

// ===== CREATE PRODUCT (admin) =====
router.post('/', protect, adminOnly,
    [
        body('name').trim().notEmpty().withMessage('Nombre requerido'),
        body('description').trim().notEmpty().withMessage('Descripción requerida'),
        body('price').isFloat({ min: 0 }).withMessage('Precio inválido'),
        body('category').isIn(['kraft','compostable','vidrio','bagazo','otro']).withMessage('Categoría inválida')
    ],
    async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

            const product = await Product.create(req.body);
            res.status(201).json({ product });
        } catch (err) { next(err); }
    }
);

// ===== UPDATE PRODUCT (admin) =====
router.put('/:id', protect, adminOnly, async (req, res, next) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!product) return res.status(404).json({ message: 'Producto no encontrado' });
        res.json({ product });
    } catch (err) { next(err); }
});

// ===== DELETE PRODUCT (admin, soft delete) =====
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, { active: false }, { new: true });
        if (!product) return res.status(404).json({ message: 'Producto no encontrado' });
        res.json({ message: 'Producto eliminado' });
    } catch (err) { next(err); }
});

module.exports = router;
