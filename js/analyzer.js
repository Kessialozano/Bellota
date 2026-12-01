/* ================================================================
   analyzer.js — Analizador de Exposición a Microplásticos
   Integra REST Countries API desde el backend
   ================================================================ */

const API_BASE = '';

/* ===== MATERIAL RISK SCORES (0-100) ===== */
const MATERIAL_RISK = {
    unicel:           { score: 95, name: 'Unicel (EPS)', category: 'Empaques' },
    pvc:              { score: 90, name: 'PVC / Film plástico', category: 'Empaques' },
    nylon:            { score: 70, name: 'Bolsas Nylon/LDPE', category: 'Empaques' },
    desechable_ps:    { score: 80, name: 'Cubiertos desechables', category: 'Utensilio' },
    plastico_pet:     { score: 75, name: 'Plástico PET', category: 'Empaques' },
    carton_laminado:  { score: 35, name: 'Cartón laminado', category: 'Empaques' },
    carton:           { score: 12, name: 'Cartón puro', category: 'Empaques' },
    kraft:            { score:  8, name: 'Papel Kraft', category: 'Empaques' },
    bagazo:           { score:  5, name: 'Bagazo / Pulpa', category: 'Empaques' },
    vidrio:           { score:  2, name: 'Vidrio', category: 'Empaques' },
    acero:            { score:  1, name: 'Acero inox', category: 'Empaques' },
    bambu:            { score:  1, name: 'Bambú', category: 'Empaques' },
};

const WATER_RISK = {
    garrafa_pet:  { score: 70, name: 'Garrafón PET' },
    botellas_pet: { score: 85, name: 'Botellas PET individuales' },
    filtro:       { score: 15, name: 'Filtro carbón activado' },
    vidrio:       { score:  5, name: 'Botellas de vidrio' },
    llave:        { score: 55, name: 'Agua de la llave' },
};

const BIZ_MULTIPLIER = {
    restaurante: 1.3,
    cafeteria:   1.2,
    retail:      1.0,
    oficina:     0.9,
    hogar:       1.0,
    mercado:     1.1,
};

/* ===== RECOMMENDATIONS ===== */
const RECOMMENDATIONS = [
    { minScore: 60, icon: '🚨', title: 'Elimina el unicel de inmediato', text: 'El poliestireno expandido (unicel) emite microplásticos con líquidos calientes. Sustitúyelo por bagazo de caña.' },
    { minScore: 50, icon: '🔴', title: 'Reemplaza el plástico PET y PVC', text: 'Los films plásticos y botellas PET son la mayor fuente de contaminación. Usa vidrio o acero.' },
    { minScore: 30, icon: '🟡', title: 'Mejora tu fuente de agua', text: 'El garrafón de plástico libera microplásticos al agua. Instala un filtro de carbón activado.' },
    { minScore: 10, icon: '🟢', title: 'Finaliza la transición a Bellota', text: 'Estás cerca. Los últimos empaques convencionales que queden: sustitúyelos por kraft o bagazo.' },
    { minScore: 0,  icon: '🌿', title: 'Mantén tus prácticas eco', text: '¡Felicidades! Tu exposición es muy baja. Comparte tu experiencia y ayuda a otros negocios a hacer el cambio.' }
];

/* ===== CALCULATE EXPOSURE ===== */
function calculateExposure(formData) {
    const selectedMaterials = formData.materials;
    const waterSource       = formData.waterSource;
    const bizType           = formData.bizType;

    if (selectedMaterials.length === 0 && !waterSource) return 0;

    // Material score: average of selected materials (or 0 if none selected)
    let materialScore = 0;
    if (selectedMaterials.length > 0) {
        const scores = selectedMaterials.map(m => MATERIAL_RISK[m]?.score || 0);
        materialScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    }

    // Water score
    const waterScore = WATER_RISK[waterSource]?.score || 50;

    // Combined score (materials 70%, water 30%)
    let combined = materialScore * 0.70 + waterScore * 0.30;

    // Apply business multiplier
    const multiplier = BIZ_MULTIPLIER[bizType] || 1.0;
    combined *= multiplier;

    // Clamp 0–100
    return Math.min(100, Math.max(0, Math.round(combined)));
}

/* ===== RISK LABEL ===== */
function getRiskLevel(pct) {
    if (pct >= 65) return { label: 'Alto Riesgo', cls: 'risk-high' };
    if (pct >= 35) return { label: 'Riesgo Moderado', cls: 'risk-medium' };
    return { label: 'Riesgo Bajo', cls: 'risk-low' };
}

/* ===== RENDER RESULTS ===== */
function renderResults(pct, formData) {
    const resultsEl = document.getElementById('analyzerResults');
    resultsEl.style.display = 'block';
    resultsEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // Gauge
    document.getElementById('gaugePct').textContent = pct + '%';
    const gaugeRing = document.getElementById('gaugeRing');
    gaugeRing.style.setProperty('--pct', pct + '%');

    // Risk badge
    const risk = getRiskLevel(pct);
    const badgeEl = document.getElementById('riskBadge');
    badgeEl.textContent = risk.label;
    badgeEl.className   = 'risk-badge ' + risk.cls;

    // Breakdown
    const selectedMaterials = formData.materials;
    const breakdownEl = document.getElementById('breakdownList');
    const items = [];

    if (selectedMaterials.length > 0) {
        const matScore = selectedMaterials.map(m => MATERIAL_RISK[m]?.score || 0).reduce((a,b)=>a+b,0)/selectedMaterials.length;
        items.push({ label: 'Empaques y materiales', value: Math.round(matScore), weight: '70%' });
    }
    if (formData.waterSource) {
        items.push({ label: `Agua (${WATER_RISK[formData.waterSource]?.name||''})`, value: WATER_RISK[formData.waterSource]?.score||0, weight: '30%' });
    }

    breakdownEl.innerHTML = items.map(item => `
        <div class="breakdown-item">
            <div class="breakdown-label">
                <span>${item.label}</span>
                <span>${item.value}% <small style="color:#8D6E63">(peso ${item.weight})</small></span>
            </div>
            <div class="breakdown-bar-bg">
                <div class="breakdown-bar" style="width:${item.value}%;background:${item.value>60?'#DC2626':item.value>35?'#B45309':'#2D6A4F'}"></div>
            </div>
        </div>
    `).join('');

    // Recommendations
    const recs = RECOMMENDATIONS.filter(r => pct >= r.minScore).slice(0, 3);
    document.getElementById('recommendationsList').innerHTML = `
        <h4 style="font-size:.9rem;color:var(--brown-dark);margin-bottom:.8rem">💡 Recomendaciones</h4>
        ${recs.map(r => `
            <div class="recommendation-item">
                <span class="rec-icon">${r.icon}</span>
                <div class="rec-text">
                    <strong>${r.title}</strong>
                    <span>${r.text}</span>
                </div>
            </div>`).join('')}
    `;

    // Fetch API country data
    fetchCountryData();
}

/* ===== FETCH COUNTRY DATA (External API via backend) ===== */
async function fetchCountryData() {
    const apiBox     = document.getElementById('apiDataBox');
    const apiContent = document.getElementById('apiDataContent');
    apiBox.style.display = 'block';
    apiContent.innerHTML = '<span style="color:#8D6E63;font-size:.8rem">Cargando datos de contexto...</span>';

    try {
        // Try backend proxy first
        let data = null;
        if (API_BASE) {
            const res = await fetch(`${API_BASE}/api/analyzer/country-data?country=mexico`, { signal: AbortSignal.timeout(5000) });
            if (res.ok) data = await res.json();
        }

        // Direct REST Countries API fallback
        if (!data) {
            const res = await fetch('https://restcountries.com/v3.1/name/mexico?fields=name,population,area,flags,region', { signal: AbortSignal.timeout(5000) });
            if (res.ok) {
                const arr = await res.json();
                data = { country: arr[0], plasticStats: getMexicoStats() };
            }
        }

        if (data && data.country) {
            const c = data.country;
            const stats = data.plasticStats || getMexicoStats();
            apiContent.innerHTML = `
                <div style="display:flex;gap:.8rem;align-items:center;flex-wrap:wrap">
                    ${c.flags ? `<img src="${c.flags.png||c.flags.svg}" alt="Bandera" style="height:24px;border-radius:2px">` : ''}
                    <div>
                        <div style="font-weight:600;color:var(--brown-dark)">${c.name?.common || 'México'}</div>
                        <div style="font-size:.75rem;color:#8D6E63">Población: ${(c.population/1e6).toFixed(1)} M · ${c.region || 'Americas'}</div>
                    </div>
                </div>
                <div style="margin-top:.6rem;display:flex;flex-wrap:wrap;gap:.5rem">
                    ${stats.map(s=>`
                        <div style="font-size:.78rem;padding:.25rem .6rem;background:rgba(93,64,55,0.07);border-radius:6px;color:var(--text-mid)">
                            ${s}
                        </div>`).join('')}
                </div>
            `;
        } else {
            apiContent.innerHTML = getMexicoStatsFallback();
        }
    } catch (e) {
        apiContent.innerHTML = getMexicoStatsFallback();
    }
}

function getMexicoStats() {
    return [
        '12.9 M ton/año de residuos plásticos generados',
        '11% reciclaje efectivo de plástico',
        'Puesto #12 mundial en contaminación marina por plástico',
        '94% del agua embotellada en México contiene microplásticos (OMS)',
        'Microplásticos detectados en 83% de las muestras de agua de la llave'
    ];
}

function getMexicoStatsFallback() {
    return `<div style="font-size:.78rem;color:#8D6E63">
        📊 México genera ~12.9M ton/año de residuos plásticos con solo 11% de reciclaje efectivo.
        Los microplásticos están presentes en el 94% del agua embotellada (OMS, 2023).
    </div>`;
}

/* ===== FORM SUBMIT ===== */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('analyzerForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const bizType  = document.getElementById('bizType').value;
        const water    = document.getElementById('waterSource').value;
        const checked  = [...document.querySelectorAll('#packagingCheck input[type=checkbox]:checked')].map(el => el.value);
        const bizDesc  = document.getElementById('bizDesc').value.trim();

        if (!bizType) return showToast('Selecciona el tipo de negocio');

        const btn = document.getElementById('analyzeBtn');
        btn.textContent = 'Calculando...';
        btn.disabled    = true;

        const formData = { bizType, waterSource: water, materials: checked, description: bizDesc };

        // Try backend analysis
        let pct = null;
        if (API_BASE) {
            try {
                const res = await fetch(`${API_BASE}/api/analyzer/analyze`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData),
                    signal: AbortSignal.timeout(6000)
                });
                if (res.ok) {
                    const data = await res.json();
                    pct = data.exposurePct;
                }
            } catch (err) { /* fallback to local */ }
        }

        // Fallback: local calculation
        if (pct === null) pct = calculateExposure(formData);

        await new Promise(r => setTimeout(r, 600)); // Brief delay for UX
        renderResults(pct, formData);

        btn.textContent = '📊 Recalcular';
        btn.disabled    = false;
    });
});
