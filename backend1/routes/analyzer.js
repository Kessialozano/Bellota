// routes/analyzer.js — Analizador microplásticos + integración REST Countries API
const express = require('express');
const router  = express.Router();

// ===== MATERIAL RISK SCORES ===== (igual que frontend para validación server-side)
const MATERIAL_RISK = {
    unicel: 95, pvc: 90, nylon: 70, desechable_ps: 80, plastico_pet: 75,
    carton_laminado: 35, carton: 12, kraft: 8, bagazo: 5, vidrio: 2, acero: 1, bambu: 1
};
const WATER_RISK = {
    garrafa_pet: 70, botellas_pet: 85, filtro: 15, vidrio: 5, llave: 55
};
const BIZ_MULT = {
    restaurante: 1.3, cafeteria: 1.2, retail: 1.0, oficina: 0.9, hogar: 1.0, mercado: 1.1
};

// ===== POST /api/analyzer/analyze =====
router.post('/analyze', async (req, res, next) => {
    try {
        const { bizType, waterSource, materials = [], description } = req.body;

        if (!bizType) return res.status(400).json({ message: 'bizType es requerido' });

        let matScore = 0;
        if (materials.length > 0) {
            const scores = materials.map(m => MATERIAL_RISK[m] || 0);
            matScore = scores.reduce((a, b) => a + b, 0) / scores.length;
        }

        const waterScore = WATER_RISK[waterSource] || 50;
        const combined   = matScore * 0.70 + waterScore * 0.30;
        const multiplier = BIZ_MULT[bizType] || 1.0;
        const exposurePct = Math.min(100, Math.max(0, Math.round(combined * multiplier)));

        // Determine risk level
        let riskLevel = 'bajo';
        if (exposurePct >= 65) riskLevel = 'alto';
        else if (exposurePct >= 35) riskLevel = 'moderado';

        const breakdown = [];
        if (materials.length > 0) {
            breakdown.push({ category: 'Empaques', score: Math.round(matScore), weight: 70 });
        }
        breakdown.push({
            category: 'Agua',
            score: waterScore,
            weight: 30,
            source: waterSource || 'no especificado'
        });

        res.json({
            exposurePct,
            riskLevel,
            breakdown,
            bizType,
            timestamp: new Date().toISOString()
        });
    } catch (err) { next(err); }
});

// ===== GET /api/analyzer/country-data — Integración API externa: REST Countries =====
router.get('/country-data', async (req, res, next) => {
    try {
        const country = req.query.country || 'mexico';

        // Dynamic import para node-fetch (ESM)
        const { default: fetch } = await import('node-fetch');

        const response = await fetch(
            `https://restcountries.com/v3.1/name/${encodeURIComponent(country)}?fields=name,population,area,flags,region,subregion`,
            { signal: AbortSignal.timeout(6000) }
        );

        if (!response.ok) throw new Error('API externa no respondió');

        const data = await response.json();
        const countryData = Array.isArray(data) ? data[0] : data;

        // Augment with static plastic waste data for Mexico
        const plasticStats = getPlasticStats(country.toLowerCase());

        res.json({
            country: countryData,
            plasticStats,
            source: 'REST Countries API v3.1 — restcountries.com',
            retrievedAt: new Date().toISOString()
        });
    } catch (err) {
        // Graceful fallback with static data
        res.json({
            country: { name: { common: 'México' }, population: 128000000, region: 'Americas', flags: null },
            plasticStats: getPlasticStats('mexico'),
            source: 'Datos estáticos (API externa no disponible)',
            retrievedAt: new Date().toISOString(),
            warning: err.message
        });
    }
});

function getPlasticStats(country) {
    const stats = {
        mexico: [
            '12.9 M toneladas/año de residuos plásticos generados',
            'Solo 11% de reciclaje efectivo de plástico',
            'Puesto #12 mundial en contaminación marina por plástico',
            '94% del agua embotellada contiene microplásticos (OMS 2023)',
            'Microplásticos en 83% de muestras de agua potable'
        ],
        default: [
            'Los microplásticos se detectan en el 100% de muestras de sangre humana (Nature Medicine 2022)',
            '8 millones de toneladas de plástico llegan a los océanos cada año',
            'El plástico tarda entre 400 y 1000 años en degradarse',
            'Los microplásticos se han encontrado en pulmones, placenta y leche materna'
        ]
    };
    return stats[country] || stats.default;
}

module.exports = router;
