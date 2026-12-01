/* ================================================================
   catalog.js — Productos Bellota · Animación Elevación + Apertura
   ================================================================ */

const API_BASE = '';

/* ===== PRODUCTS DATA ===== */
const products = [
    {
        id: 1,
        name: 'Tubo Kraft Cilíndrico',
        type: 'tubo-cyl',
        emoji: '🌿',
        image: '',  /* ← pega aquí la URL de tu imagen (ej: https://i.imgur.com/xxx.jpg) */
        description: 'Tubo cilíndrico de cartón kraft para velas, cosméticos y alimentos. Tapa press-fit, imprimible offset.',
        badge: 'Para Cosméticos',
        category: 'tubos',
        boxColors: { front: '#D4A86A', left: '#9A7040' },
        price: 2.50,
        priceUnit: '/pieza',
        minQty: 50,
        tags: ['Kraft', 'Cilíndrico', 'Velas'],
        catalogo: {
            presentaciones: [
                { size: 'Mini Ø5 × 8 cm', price: '$1.80/pza', min: 'Mín. 100 pzas' },
                { size: 'Mediano Ø7 × 12 cm', price: '$2.50/pza', min: 'Mín. 50 pzas' },
                { size: 'Grande Ø10 × 18 cm', price: '$4.20/pza', min: 'Mín. 30 pzas' },
                { size: 'XL Ø12 × 25 cm', price: '$6.80/pza', min: 'Mín. 20 pzas' }
            ],
            materiales: ['Cartón kraft reciclado 300g', 'Tapa press-fit kraft', 'Sin blanqueadores', 'Interior kraft natural'],
            certificaciones: ['FSC Certificado', 'Compostable ASTM D6400', 'Contacto alimentario OK'],
            caracteristicas: ['Tapa de presión sin pegamento', 'Cilindro 100% kraft', 'Imprimible offset/serigrafía']
        },
        uso: [
            { icon: '1️⃣', title: 'Apertura', desc: 'Jala la tapa hacia arriba con movimiento firme. Diseño press-fit sin bisagras.' },
            { icon: '2️⃣', title: 'Contenido', desc: 'Coloca el producto dentro. Ideal para velas, cosméticos sólidos o especias.' },
            { icon: '3️⃣', title: 'Cierre', desc: 'Presiona la tapa hasta escuchar el clic. Queda hermético.' },
            { icon: '4️⃣', title: 'Reciclar', desc: 'Aplana el tubo y deposita en contenedor de cartón. Composta en 6 semanas.' }
        ],
        eco: { co2: '72% menos CO₂ vs tubo plástico', bio: '6 semanas en compostera', agua: '65% menos agua vs tubo PVC', dato: 'Un tubo kraft reutilizado 3 veces evita 90 g de plástico virgen' }
    },
    {
        id: 2,
        name: 'Set Tubos Mini',
        type: 'tubos-set',
        emoji: '🫙',
        image: '',  /* ← URL de imagen */
        description: 'Set de 3 tubos kraft de distintas alturas para líneas de producto, especias, té o regalo corporativo.',
        badge: 'Set 3 Tamaños',
        category: 'tubos',
        boxColors: { front: '#C89A60', left: '#8C6440' },
        price: 6.90,
        priceUnit: '/set 3 pzas',
        minQty: 20,
        tags: ['Kraft', 'Set', 'Regalo'],
        catalogo: {
            presentaciones: [
                { size: 'Set S/M/L (tapas kraft)', price: '$6.90/set', min: 'Mín. 20 sets' },
                { size: 'Set con tapa negra mate', price: '$8.50/set', min: 'Mín. 15 sets' },
                { size: 'Set personalizado logos', price: '$9.80/set', min: 'Mín. 30 sets' }
            ],
            materiales: ['Cartón kraft 300g', 'Tapas press-fit', 'Papel interior opcional', 'Sin pegamentos tóxicos'],
            certificaciones: ['FSC', 'Compostable ASTM D6400'],
            caracteristicas: ['3 alturas coordinadas', 'Apilables para almacén', 'Imprimibles individualmente']
        },
        uso: [
            { icon: '1️⃣', title: 'Organizar', desc: 'Usa cada tubo para una variedad: pequeño para chile, mediano para orégano, grande para canela.' },
            { icon: '2️⃣', title: 'Personalizar', desc: 'Imprime etiquetas o stickers para distinguir cada contenido.' },
            { icon: '3️⃣', title: 'Presentar', desc: 'Agrupa los 3 tubos en una base de madera o caja kraft para regalo.' },
            { icon: '4️⃣', title: 'Reciclar', desc: 'Compostar o reciclaje de cartón. Se desintegra en 8 semanas.' }
        ],
        eco: { co2: '75% menos CO₂ vs frascos plásticos', bio: '8 semanas en compostera casera', agua: '70% menos agua vs frascos PET', dato: 'Un set de 3 tubos reemplaza 60 frascos plásticos al año' }
    },
    {
        id: 3,
        name: 'Caja Premium Kraft',
        type: 'caja-kraft',
        emoji: '🎁',
        image: '',  /* ← URL de imagen */
        description: 'Caja kraft rígida minimalista con tapa telescópica. Para pasteles, perfumes y gift boxes boutique.',
        badge: 'Gift Premium',
        category: 'cajas',
        boxColors: { front: '#EDD5A0', left: '#C89A60' },
        price: 4.80,
        priceUnit: '/pieza',
        minQty: 30,
        tags: ['Kraft', 'Premium', 'Gift Box'],
        catalogo: {
            presentaciones: [
                { size: 'S 10×10×5 cm', price: '$3.20/pza', min: 'Mín. 50 pzas' },
                { size: 'M 20×20×10 cm', price: '$4.80/pza', min: 'Mín. 30 pzas' },
                { size: 'L 30×30×15 cm', price: '$7.50/pza', min: 'Mín. 20 pzas' },
                { size: 'XL 40×40×20 cm', price: '$12.00/pza', min: 'Mín. 10 pzas' }
            ],
            materiales: ['Cartón kraft rígido 400g', 'Tapa telescópica', 'Ribbon kraft natural', 'Papel tissue interior'],
            certificaciones: ['FSC Certificado', 'Sin barniz UV', 'Reciclable 100%'],
            caracteristicas: ['Tapa desmontable', 'Rígido reforzado en esquinas', 'Imprimible offset / hot-stamp']
        },
        uso: [
            { icon: '1️⃣', title: 'Preparar', desc: 'Coloca papel tissue en el interior para proteger el contenido.' },
            { icon: '2️⃣', title: 'Colocar', desc: 'Acomoda el producto. La caja aguanta hasta 1.5 kg.' },
            { icon: '3️⃣', title: 'Cerrar', desc: 'Desliza la tapa hasta encajar. Añade ribbon si deseas.' },
            { icon: '4️⃣', title: 'Reciclar', desc: 'Cartón rígido reciclable. Separa el ribbon antes de depositar.' }
        ],
        eco: { co2: '80% menos CO₂ vs caja plástica rígida', bio: '4-8 semanas en compostera', agua: '65% menos agua en producción', dato: 'El cartón kraft puede reciclarse 7 veces sin perder resistencia' }
    },
    {
        id: 4,
        name: 'Vaso Kraft Plegable',
        type: 'vaso-kraft',
        emoji: '☕',
        image: '',  /* ← URL de imagen */
        description: 'Vaso de café kraft plegable desde hoja plana. Sin plástico interior, apto para bebidas hasta 90°C.',
        badge: 'Sin Plástico',
        category: 'bolsas',
        boxColors: { front: '#D4A86A', left: '#9A7440' },
        price: 1.20,
        priceUnit: '/pieza',
        minQty: 100,
        tags: ['Kraft', 'Café', 'Plegable'],
        catalogo: {
            presentaciones: [
                { size: 'Vaso 8 oz (240 ml)', price: '$0.90/pza', min: 'Mín. 200 pzas' },
                { size: 'Vaso 12 oz (360 ml)', price: '$1.20/pza', min: 'Mín. 100 pzas' },
                { size: 'Vaso 16 oz (480 ml)', price: '$1.60/pza', min: 'Mín. 100 pzas' },
                { size: 'Vaso + Tapa kraft', price: '$1.90/pza', min: 'Mín. 100 pzas' }
            ],
            materiales: ['Cartón kraft 350g', 'Interior PLA vegetal', 'Sin PE ni PS', 'Base kraft doble'],
            certificaciones: ['OK Compost Industrial', 'FDA Food Contact', 'Sin PFAS'],
            caracteristicas: ['Resiste líquidos calientes 90°C', 'Plegable para almacén plano', 'Imprimible flexografía']
        },
        uso: [
            { icon: '1️⃣', title: 'Doblar', desc: 'Dobla la hoja plana por las líneas marcadas para formar el cuerpo cilíndrico.' },
            { icon: '2️⃣', title: 'Base', desc: 'Encaja la base circular de cartón. No requiere pegamento.' },
            { icon: '3️⃣', title: 'Usar', desc: 'Sirve bebida caliente hasta 90°C. El interior PLA vegetal evita filtraciones.' },
            { icon: '4️⃣', title: 'Compostar', desc: 'Compostera industrial. Biodegrada en 90 días certificados.' }
        ],
        eco: { co2: '85% menos CO₂ vs vaso PS/PE', bio: '90 días en compostera industrial', agua: 'Sin microplásticos en bebida', dato: 'Un vaso kraft compostable ahorra 450 años vs vaso unicel' }
    },
    {
        id: 5,
        name: 'Bolsa Kraft Gourmet',
        type: 'bolsa-kraft',
        emoji: '🫘',
        image: '',  /* ← URL de imagen */
        description: 'Bolsa stand-up de papel kraft para café, especias y productos gourmet. Fondo expandible y cierre superior.',
        badge: 'Stand-Up',
        category: 'bolsas',
        boxColors: { front: '#C89A60', left: '#9A7440' },
        price: 1.80,
        priceUnit: '/pieza',
        minQty: 100,
        tags: ['Kraft', 'Café', 'Stand-Up'],
        catalogo: {
            presentaciones: [
                { size: '100 g (11×5×18 cm)', price: '$1.20/pza', min: 'Mín. 200 pzas' },
                { size: '250 g (14×6×22 cm)', price: '$1.80/pza', min: 'Mín. 100 pzas' },
                { size: '500 g (17×8×28 cm)', price: '$2.60/pza', min: 'Mín. 100 pzas' },
                { size: '1 kg (20×10×35 cm)', price: '$3.80/pza', min: 'Mín. 50 pzas' }
            ],
            materiales: ['Papel kraft 90 g/m²', 'Laminado PLA interior', 'Válvula desgasificación opcional', 'Cierre zip kraft'],
            certificaciones: ['OK Compost Industrial', 'FDA Food Contact', 'BRC Packaging'],
            caracteristicas: ['Fondo expandible', 'Se sostiene solo (stand-up)', 'Ventana transparente opcional']
        },
        uso: [
            { icon: '1️⃣', title: 'Llenar', desc: 'Coloca el producto por la parte superior. No superar el 85% de capacidad.' },
            { icon: '2️⃣', title: 'Sellar', desc: 'Dobla la parte superior 3 veces hacia adelante o usa el zip kraft.' },
            { icon: '3️⃣', title: 'Almacenar', desc: 'Se sostiene solo gracias al fondo expandible. Protege aromas hasta 6 meses.' },
            { icon: '4️⃣', title: 'Compostar', desc: 'Compostera industrial. Laminado PLA biodegrada en 180 días certificados.' }
        ],
        eco: { co2: '78% menos CO₂ vs bolsa laminada plástico', bio: '180 días en compostera industrial', agua: '70% menos agua que laminado PE/PET', dato: 'Una bolsa kraft gourmet reemplaza 500 g de plástico laminado al año' }
    },
    {
        id: 6,
        name: 'Set Kraft Natural',
        type: 'set-natural',
        emoji: '🌱',
        image: '',  /* ← URL de imagen */
        description: 'Set coordinado: caja kraft rígida + 2 botellas kraft. Ideal para kits de producto o canastas regalo.',
        badge: 'Set Completo',
        category: 'sets',
        boxColors: { front: '#EDD5A0', left: '#9A7040' },
        price: 18.50,
        priceUnit: '/set',
        minQty: 10,
        tags: ['Set', 'Kraft', 'Boutique'],
        catalogo: {
            presentaciones: [
                { size: 'Set S: caja 15cm + 2 botes 100ml', price: '$12.00/set', min: 'Mín. 20 sets' },
                { size: 'Set M: caja 20cm + 2 botes 200ml', price: '$18.50/set', min: 'Mín. 10 sets' },
                { size: 'Set L: caja 25cm + 2 botes 350ml', price: '$28.00/set', min: 'Mín. 8 sets' }
            ],
            materiales: ['Caja cartón kraft 400g', 'Botellas papel kraft/PLA', 'Relleno papel shred kraft', 'Ribbon natural opcional'],
            certificaciones: ['FSC', 'Compostable PLA OK', 'Sin plásticos vírgenes'],
            caracteristicas: ['Set coordinado kraft natural', 'Botellas con liner PLA', 'Personalizable con logo']
        },
        uso: [
            { icon: '1️⃣', title: 'Preparar caja', desc: 'Coloca shred de papel kraft en el interior para proteger y dar volumen.' },
            { icon: '2️⃣', title: 'Colocar botellas', desc: 'Inserta las 2 botellas en las divisiones kraft incluidas.' },
            { icon: '3️⃣', title: 'Cerrar y regalar', desc: 'Cierra la tapa. Añade ribbon y tarjeta personalizada.' },
            { icon: '4️⃣', title: 'Reciclar todo', desc: 'Caja y botellas 100% reciclables. Shred compostable en 4 semanas.' }
        ],
        eco: { co2: '82% menos CO₂ vs set plástico/vidrio virgen', bio: '4-8 semanas para caja y shred', agua: '75% menos agua que set vidrio soplado', dato: 'Un set kraft natural reemplaza 850 g de plástico mixto por regalo' }
    }
];

/* ===== PACKAGE VISUAL HTML (imagen real o ilustración CSS) ===== */
function getPackageVisual(product) {
    /* Si tiene URL de imagen, mostrar la foto real */
    if (product.image) {
        return `<img src="${product.image}" alt="${product.name}" class="pkg-photo" loading="lazy">`;
    }
    /* Sin imagen: ilustración CSS animada */
    switch (product.type) {
        case 'tubo-cyl':
            return `
            <div class="pkg-vis pkg-tubo-cyl">
                <div class="tubo-lid"></div>
                <div class="tubo-body">
                    <div class="tubo-label-band">
                        <span>BELLOTA</span>
                    </div>
                </div>
                <div class="tubo-bottom"></div>
            </div>`;

        case 'tubos-set':
            return `
            <div class="pkg-vis pkg-tubos-set">
                <div class="ts-tube ts-tall">
                    <div class="ts-lid"></div>
                    <div class="ts-body"></div>
                    <div class="ts-bottom"></div>
                </div>
                <div class="ts-tube ts-mid">
                    <div class="ts-lid"></div>
                    <div class="ts-body"></div>
                    <div class="ts-bottom"></div>
                </div>
                <div class="ts-tube ts-short">
                    <div class="ts-lid"></div>
                    <div class="ts-body"></div>
                    <div class="ts-bottom"></div>
                </div>
            </div>`;

        case 'caja-kraft':
            return `
            <div class="pkg-vis pkg-caja-kraft">
                <div class="cj-lid"></div>
                <div class="cj-body">
                    <div class="cj-ribbon-h"></div>
                    <div class="cj-ribbon-v"></div>
                </div>
            </div>`;

        case 'vaso-kraft':
            return `
            <div class="pkg-vis pkg-vaso-kraft">
                <div class="vk-rim"></div>
                <div class="vk-body">
                    <div class="vk-sleeve"></div>
                    <div class="vk-fold-line"></div>
                </div>
                <div class="vk-base"></div>
            </div>`;

        case 'bolsa-kraft':
            return `
            <div class="pkg-vis pkg-bolsa-kraft">
                <div class="bk-flap">
                    <div class="bk-notch"></div>
                </div>
                <div class="bk-body">
                    <div class="bk-label"></div>
                </div>
                <div class="bk-base"></div>
            </div>`;

        case 'set-natural':
            return `
            <div class="pkg-vis pkg-set-natural">
                <div class="sn-box">
                    <div class="sn-box-lid"></div>
                    <div class="sn-box-body">
                        <div class="sn-ribbon-v"></div>
                    </div>
                </div>
                <div class="sn-bottles">
                    <div class="sn-bottle sn-b1"></div>
                    <div class="sn-bottle sn-b2"></div>
                </div>
            </div>`;

        default:
            return `<div class="pkg-vis" style="font-size:3rem;opacity:.4">${product.emoji}</div>`;
    }
}

/* ===== RENDER PRODUCTS ===== */
function renderProducts(filter = 'all') {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    const filtered = filter === 'all' ? products : products.filter(p => p.category === filter);

    grid.innerHTML = filtered.map(product => `
        <div class="pkg-card-new" data-id="${product.id}">
            <div class="pkg-visual-wrap">
                ${getPackageVisual(product)}
            </div>
            <div class="pkg-info">
                <span class="pkg-badge">${product.badge}</span>
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="pkg-tags">
                    ${product.tags.map(t => `<span class="pkg-tag">${t}</span>`).join('')}
                </div>
                <div class="pkg-actions">
                    <button class="btn-primary" onclick="openModal(${product.id}); return false;">
                        📋 Ver Detalles
                    </button>
                    <button class="btn-add-cart" onclick="addToCart(${product.id}); return false;" title="Agregar al carrito">+</button>
                </div>
            </div>
        </div>
    `).join('');
}

/* ===== FILTER ===== */
function initFilters() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            renderProducts(this.dataset.filter);
        });
    });
}

/* ===== MODAL ===== */
function openModal(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    document.getElementById('modalHeader').innerHTML = `
        <div class="mh-emoji">${product.emoji}</div>
        <div>
            <h3>${product.name}</h3>
            <p>${product.description}</p>
        </div>
    `;
    document.getElementById('modalHeader').style.background =
        `linear-gradient(135deg, ${product.boxColors.front}, ${product.boxColors.left})`;

    const cat = product.catalogo;
    document.getElementById('tab-catalogo').innerHTML = `
        <div class="catalog-grid">
            ${cat.presentaciones.map(p => `
                <div class="catalog-item">
                    <div class="item-size">${p.size}</div>
                    <div class="item-price">${p.price}</div>
                    <div class="item-min">${p.min}</div>
                </div>`).join('')}
        </div>
        <div class="catalog-section-tags">
            <h4>🧪 Materiales</h4>
            <div class="ctags">${cat.materiales.map(m => `<span class="ctag">${m}</span>`).join('')}</div>
        </div>
        <div class="catalog-section-tags">
            <h4>🎖️ Certificaciones</h4>
            <div class="ctags">${cat.certificaciones.map(c => `<span class="ctag">${c}</span>`).join('')}</div>
        </div>
        <div class="catalog-section-tags">
            <h4>✨ Características</h4>
            <div class="ctags">${cat.caracteristicas.map(c => `<span class="ctag">${c}</span>`).join('')}</div>
        </div>
    `;

    document.getElementById('tab-uso').innerHTML = `
        <div class="uso-steps">
            ${product.uso.map(s => `
                <div class="uso-step">
                    <span class="uso-step-num">${s.icon}</span>
                    <div>
                        <h4>${s.title}</h4>
                        <p>${s.desc}</p>
                    </div>
                </div>`).join('')}
        </div>
    `;

    const eco = product.eco;
    document.getElementById('tab-eco').innerHTML = `
        <div class="eco-stats">
            <div class="eco-stat"><div class="eco-stat-val">💨 CO₂</div><div class="eco-stat-lbl">${eco.co2}</div></div>
            <div class="eco-stat"><div class="eco-stat-val">🌿 Bio</div><div class="eco-stat-lbl">${eco.bio}</div></div>
            <div class="eco-stat"><div class="eco-stat-val">💧 Agua</div><div class="eco-stat-lbl">${eco.agua}</div></div>
            <div class="eco-stat"><div class="eco-stat-val">♻️ Ciclo</div><div class="eco-stat-lbl">Economía circular</div></div>
        </div>
        <div class="eco-dato">💡 <strong>Dato:</strong> ${eco.dato}</div>
    `;

    document.getElementById('modalCartAction').innerHTML = `
        <div class="modal-qty">
            <button class="qty-btn" id="qtyMinus">−</button>
            <span class="qty-val" id="qtyVal">1</span>
            <button class="qty-btn" id="qtyPlus">+</button>
            <span class="modal-price" id="modalPrice" style="margin-left:.8rem">
                <strong>$${(product.price * 1).toFixed(2)}</strong>
            </span>
        </div>
        <button class="btn-primary" id="modalAddCart" style="flex:1">
            + Agregar al carrito
        </button>
    `;

    let qty = 1;
    document.getElementById('qtyMinus').addEventListener('click', () => {
        if (qty > 1) { qty--; updateModalPrice(product, qty); }
    });
    document.getElementById('qtyPlus').addEventListener('click', () => {
        qty++; updateModalPrice(product, qty);
    });
    document.getElementById('modalAddCart').addEventListener('click', () => {
        addToCart(product.id, qty);
        closeModal();
    });

    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
    document.querySelector('[data-tab="catalogo"]').classList.add('active');
    document.getElementById('tab-catalogo').classList.add('active');

    document.getElementById('modalOverlay').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function updateModalPrice(product, qty) {
    document.getElementById('qtyVal').textContent = qty;
    document.getElementById('modalPrice').innerHTML =
        `<strong>$${(product.price * qty).toFixed(2)}</strong>`;
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
    document.body.style.overflow = '';
}

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    initFilters();

    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('modalOverlay').addEventListener('click', e => {
        if (e.target === document.getElementById('modalOverlay')) closeModal();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.dataset.tab;
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
            this.classList.add('active');
            document.getElementById('tab-' + tab).classList.add('active');
        });
    });

    fetchProductsFromAPI();
});

async function fetchProductsFromAPI() {
    if (!API_BASE) return;
    try {
        const res = await fetch(`${API_BASE}/api/products`);
        if (res.ok) {
            const data = await res.json();
            if (data.products && data.products.length > 0) {
                console.log('API products loaded:', data.products.length);
            }
        }
    } catch (e) { /* backend not available, use local data */ }
}
