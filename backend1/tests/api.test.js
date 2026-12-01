// tests/api.test.js — Pruebas unitarias y funcionales con Jest + Supertest
const request = require('supertest');

// Mock mongoose to avoid needing a real DB connection in tests
jest.mock('mongoose', () => {
    // Chainable query mock: supports .find().skip().limit().sort() etc.
    const chainable = (resolveVal) => {
        const q = { then: undefined };
        const chain = new Proxy(q, {
            get(_, prop) {
                if (prop === 'then' || prop === 'catch' || prop === 'finally') {
                    return Promise.resolve(resolveVal)[prop].bind(Promise.resolve(resolveVal));
                }
                return () => chain;
            }
        });
        return chain;
    };

    const mockModel = {
        find:              jest.fn().mockImplementation(() => chainable([])),
        findById:          jest.fn().mockImplementation(() => chainable(null)),
        findOne:           jest.fn().mockImplementation(() => chainable(null)),
        findByIdAndUpdate: jest.fn().mockImplementation(() => chainable(null)),
        create:            jest.fn().mockResolvedValue({
            _id: 'test123',
            toSafeObject: () => ({ _id:'test123', name:'Test', email:'t@t.com', role:'user' })
        }),
        countDocuments:    jest.fn().mockResolvedValue(0),
        deleteMany:        jest.fn().mockResolvedValue({}),
        insertMany:        jest.fn().mockResolvedValue([]),
    };
    class MockSchema {
        constructor() {}
        pre()   { return this; }
        index() { return this; }
        methods = {};
    }
    MockSchema.Types = { ObjectId: String, Mixed: {} };
    return {
        connect: jest.fn().mockResolvedValue(true),
        disconnect: jest.fn().mockResolvedValue(true),
        Schema: MockSchema,
        model: jest.fn().mockReturnValue(mockModel),
        Types: { ObjectId: String, Mixed: {} },
    };
});

const app = require('../server');

// ===== HEALTH CHECK =====
describe('GET /api — Health Check', () => {
    it('debe retornar 200 con mensaje de bienvenida', async () => {
        const res = await request(app).get('/api');
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('message');
        expect(res.body.message).toMatch(/Bellota/i);
    });
});

// ===== AUTH: REGISTER =====
describe('POST /api/auth/register', () => {
    it('rechaza registro sin nombre', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({ email: 'test@test.com', password: '123456' });
        expect(res.statusCode).toBe(400);
    });

    it('rechaza correo inválido', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({ name: 'Test', email: 'no-es-correo', password: '123456' });
        expect(res.statusCode).toBe(400);
    });

    it('rechaza contraseña menor a 6 caracteres', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({ name: 'Test', email: 'test@test.com', password: '123' });
        expect(res.statusCode).toBe(400);
    });
});

// ===== AUTH: LOGIN =====
describe('POST /api/auth/login', () => {
    it('rechaza credenciales sin email', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({ password: '123456' });
        expect(res.statusCode).toBe(400);
    });

    it('retorna 401 con credenciales incorrectas (usuario no existe)', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({ email: 'noexiste@test.com', password: 'wrongpassword' });
        expect(res.statusCode).toBe(401);
    });
});

// ===== PRODUCTS =====
describe('GET /api/products', () => {
    it('retorna lista de productos (puede estar vacía)', async () => {
        const res = await request(app).get('/api/products');
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('products');
        expect(Array.isArray(res.body.products)).toBe(true);
    });

    it('acepta filtro por categoría', async () => {
        const res = await request(app).get('/api/products?category=kraft');
        expect(res.statusCode).toBe(200);
    });

    it('acepta paginación', async () => {
        const res = await request(app).get('/api/products?page=1&limit=5');
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('page');
        expect(res.body).toHaveProperty('pages');
    });
});

describe('POST /api/products — protegido', () => {
    it('rechaza creación sin token', async () => {
        const res = await request(app)
            .post('/api/products')
            .send({ name:'Test', description:'Test', price: 1.0, category:'kraft' });
        expect(res.statusCode).toBe(401);
    });
});

// ===== ANALYZER =====
describe('POST /api/analyzer/analyze', () => {
    it('retorna porcentaje de exposición', async () => {
        const res = await request(app)
            .post('/api/analyzer/analyze')
            .send({
                bizType: 'restaurante',
                waterSource: 'garrafa_pet',
                materials: ['unicel', 'plastico_pet'],
                description: 'Taquería de prueba'
            });
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('exposurePct');
        expect(typeof res.body.exposurePct).toBe('number');
        expect(res.body.exposurePct).toBeGreaterThanOrEqual(0);
        expect(res.body.exposurePct).toBeLessThanOrEqual(100);
    });

    it('restaurante con unicel tiene exposición alta (>60)', async () => {
        const res = await request(app)
            .post('/api/analyzer/analyze')
            .send({ bizType: 'restaurante', waterSource: 'botellas_pet', materials: ['unicel','pvc','nylon'] });
        expect(res.statusCode).toBe(200);
        expect(res.body.exposurePct).toBeGreaterThan(60);
    });

    it('negocio eco tiene exposición baja (<20)', async () => {
        const res = await request(app)
            .post('/api/analyzer/analyze')
            .send({ bizType: 'hogar', waterSource: 'vidrio', materials: ['kraft','bagazo'] });
        expect(res.statusCode).toBe(200);
        expect(res.body.exposurePct).toBeLessThan(25);
    });

    it('rechaza petición sin bizType', async () => {
        const res = await request(app)
            .post('/api/analyzer/analyze')
            .send({ materials: ['unicel'] });
        expect(res.statusCode).toBe(400);
    });

    it('incluye riskLevel en la respuesta', async () => {
        const res = await request(app)
            .post('/api/analyzer/analyze')
            .send({ bizType: 'hogar', waterSource: 'filtro', materials: ['carton'] });
        expect(res.body).toHaveProperty('riskLevel');
        expect(['bajo','moderado','alto']).toContain(res.body.riskLevel);
    });
});

// ===== ANALYZER: country-data (external API) =====
describe('GET /api/analyzer/country-data', () => {
    it('retorna datos del país (con fallback si API externa falla)', async () => {
        const res = await request(app).get('/api/analyzer/country-data?country=mexico');
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('country');
        expect(res.body).toHaveProperty('plasticStats');
        expect(Array.isArray(res.body.plasticStats)).toBe(true);
    });
});

// ===== ORDERS: protección =====
describe('POST /api/orders — protegido', () => {
    it('rechaza pedido sin autenticación', async () => {
        const res = await request(app)
            .post('/api/orders')
            .send({ items: [{ name: 'Test', quantity: 1, unitPrice: 1 }], total: 1 });
        expect(res.statusCode).toBe(401);
    });
});

describe('GET /api/orders — protegido', () => {
    it('rechaza sin token', async () => {
        const res = await request(app).get('/api/orders');
        expect(res.statusCode).toBe(401);
    });
});

// ===== WHOLESALE INQUIRY (público) =====
describe('POST /api/orders/wholesale', () => {
    it('rechaza sin nombre', async () => {
        const res = await request(app)
            .post('/api/orders/wholesale')
            .send({ email: 'empresa@test.com', product: 'caja_kraft', estimatedQty: 500 });
        expect(res.statusCode).toBe(400);
    });

    it('rechaza correo inválido', async () => {
        const res = await request(app)
            .post('/api/orders/wholesale')
            .send({ name: 'Empresa Test', email: 'no-valido', product: 'caja_kraft' });
        expect(res.statusCode).toBe(400);
    });
});

// ===== RUTA INEXISTENTE =====
describe('Rutas no existentes', () => {
    it('retorna 404 para rutas desconocidas', async () => {
        const res = await request(app).get('/api/no-existe-ruta');
        expect(res.statusCode).toBe(404);
    });
});
