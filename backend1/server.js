// ================================================================
// server.js — Servidor principal Bellota API
// ================================================================

const express      = require('express');
const cors         = require('cors');
const dotenv       = require('dotenv');
const mongoose     = require('mongoose');
const rateLimit    = require('express-rate-limit');

dotenv.config();

const authRoutes     = require('./routes/auth');
const productRoutes  = require('./routes/products');
const orderRoutes    = require('./routes/orders');
const analyzerRoutes = require('./routes/analyzer');
const errorHandler   = require('./middleware/errorHandler');

const app = express();

// ===== RATE LIMITING =====
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 min
    max: 100,
    message: { error: 'Demasiadas solicitudes. Intenta en 15 minutos.' }
});

// ===== MIDDLEWARE GLOBAL =====
app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET','POST','PUT','DELETE'],
    allowedHeaders: ['Content-Type','Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/api/', limiter);

// Serve static frontend files
app.use(express.static('../frontend'));

// ===== RUTAS =====
app.get('/api', (req, res) => {
    res.json({
        message: 'Bellota API v1.0',
        docs: {
            auth:     'POST /api/auth/register | POST /api/auth/login | GET /api/auth/profile',
            products: 'GET /api/products | POST /api/products | PUT /api/products/:id | DELETE /api/products/:id',
            orders:   'GET /api/orders | POST /api/orders | POST /api/orders/wholesale',
            analyzer: 'POST /api/analyzer/analyze | GET /api/analyzer/country-data'
        }
    });
});

app.use('/api/auth',     authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders',   orderRoutes);
app.use('/api/analyzer', analyzerRoutes);

// ===== 404 =====
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

// ===== ERROR HANDLER =====
app.use(errorHandler);

// ===== CONEXIÓN Y ARRANQUE =====
const PORT      = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/bellota';

mongoose
    .connect(MONGO_URI)
    .then(() => {
        console.log('✅ MongoDB conectado');
        app.listen(PORT, () => {
            console.log(`🌰 Bellota API corriendo en http://localhost:${PORT}`);
            console.log('📋 Endpoints: GET /api | /api/auth | /api/products | /api/orders | /api/analyzer');
        });
    })
    .catch(err => {
        console.error('❌ Error MongoDB:', err.message);
        console.log('💡 Asegúrate que MongoDB esté corriendo o revisa MONGODB_URI en .env');
        process.exit(1);
    });

module.exports = app; // para tests
