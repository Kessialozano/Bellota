// seed.js — Poblar base de datos con datos iniciales
require('dotenv').config();
const mongoose = require('mongoose');
const User     = require('./models/User');
const Product  = require('./models/Product');

const seedProducts = [
    {
        name: 'Caja Kraft Plegable', emoji: '📦', category: 'kraft',
        description: 'Caja de cartón kraft 100% reciclado con diseño modular plegable.',
        badge: 'Más Vendida', price: 1.80, priceUnit: '/pieza', minQty: 50,
        tags: ['Kraft','Plegable','Reciclado'],
        catalogo: {
            presentaciones: [
                { size:'Caja S 15×15×10 cm', price:'$0.85/pza', min:'Mín. 100 pzas' },
                { size:'Caja M 25×25×15 cm', price:'$1.80/pza', min:'Mín. 50 pzas' }
            ],
            materiales: ['Cartón kraft reciclado 300g','Sin blanqueadores clorados'],
            certificaciones: ['FSC Certificado','Compostable ASTM D6400'],
            caracteristicas: ['Armado sin pegamento','Imprimible offset']
        }
    },
    {
        name: 'Bolsa Kraft Premium', emoji: '🛍️', category: 'kraft',
        description: 'Bolsa de papel kraft reciclado con asas de algodón.',
        badge: 'Eco Premium', price: 0.65, priceUnit: '/pieza', minQty: 100,
        tags: ['Kraft','Biodegradable','Retail'],
        catalogo: {
            presentaciones: [
                { size:'Pequeña 15×8×20 cm', price:'$0.45/pza', min:'Mín. 200 pzas' },
                { size:'Grande 35×15×40 cm', price:'$0.90/pza', min:'Mín. 50 pzas' }
            ],
            materiales: ['Papel kraft 90 g/m²','Asas algodón orgánico'],
            certificaciones: ['FSC','Sin BPA'],
            caracteristicas: ['Fondo doble reforzado','Imprimible flexografía']
        }
    },
    {
        name: 'Contenedor de Bagazo', emoji: '🌾', category: 'bagazo',
        description: 'Contenedores de bagazo de caña certificados FDA. Para comida caliente y microondas.',
        badge: 'Apto Alimentos', price: 0.85, priceUnit: '/pieza', minQty: 100,
        tags: ['Bagazo','Microondas','Compostable'],
        catalogo: {
            presentaciones: [
                { size:'Plato hondo 600 ml', price:'$0.85/pza', min:'Mín. 100 pzas' },
                { size:'Bowl 500 ml', price:'$0.75/pza', min:'Mín. 100 pzas' }
            ],
            materiales: ['Bagazo de caña de azúcar','Certificado FDA'],
            certificaciones: ['FDA Food Contact','BPI Certified'],
            caracteristicas: ['Microondas hasta 3 min','Resistente a grasas']
        }
    }
];

async function seed() {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/bellota');
    console.log('✅ Conectado a MongoDB');

    // Create admin user
    await User.deleteMany({});
    await User.create([
        { name: 'Admin Bellota', email: 'admin@bellota.mx', password: 'admin123', role: 'admin' },
        { name: 'Usuario Demo',  email: 'user@bellota.mx',  password: 'user123',  role: 'user' }
    ]);
    console.log('✅ Usuarios creados');

    // Seed products
    await Product.deleteMany({});
    await Product.insertMany(seedProducts);
    console.log('✅ Productos creados');

    await mongoose.disconnect();
    console.log('🌰 Seed completado');
}

seed().catch(console.error);
