/* ================================================================
   cart.js — Carrito de compras + pedidos mayoreo Bellota
   ================================================================ */

const cart = [];

const WHOLESALE_TIERS = [
    { min: 2000, discount: 0.25, label: '25% desc. Enterprise' },
    { min: 500,  discount: 0.15, label: '15% desc. Popular' },
    { min: 100,  discount: 0.05, label: '5% desc. Inicio' },
];

function getProductById(id) {
    return products.find(p => p.id === id);
}

/* ===== ADD TO CART ===== */
function addToCart(productId, qty = 1) {
    const product = getProductById(productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.qty += qty;
    } else {
        cart.push({ id: productId, qty, name: product.name, emoji: product.emoji, price: product.price, priceUnit: product.priceUnit });
    }

    updateCartUI();
    openCart();
    showToast(`${product.emoji} ${product.name} agregado al carrito`);

    // POST to backend if available
    syncCartToBackend();
}

/* ===== REMOVE FROM CART ===== */
function removeFromCart(productId) {
    const idx = cart.findIndex(i => i.id === productId);
    if (idx !== -1) cart.splice(idx, 1);
    updateCartUI();
}

/* ===== UPDATE QUANTITY ===== */
function updateQty(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    item.qty = Math.max(1, item.qty + delta);
    updateCartUI();
}

/* ===== CALCULATE TOTALS ===== */
function getCartTotals(isWholesale) {
    const totalQty    = cart.reduce((s, i) => s + i.qty, 0);
    const subtotal    = cart.reduce((s, i) => s + i.price * i.qty, 0);
    let discount      = 0;
    let discountLabel = '';

    if (isWholesale) {
        const tier = WHOLESALE_TIERS.find(t => totalQty >= t.min);
        if (tier) {
            discount      = subtotal * tier.discount;
            discountLabel = tier.label;
        }
    }
    return { subtotal, discount, total: subtotal - discount, discountLabel, totalQty };
}

/* ===== UPDATE UI ===== */
function updateCartUI() {
    const count = cart.reduce((s, i) => s + i.qty, 0);
    const countEl = document.getElementById('cartCount');
    if (count > 0) {
        countEl.textContent = count;
        countEl.classList.add('visible');
    } else {
        countEl.classList.remove('visible');
    }

    const isWholesale = document.getElementById('wholesaleToggle')?.checked || false;
    renderCartItems();
    renderCartSummary(isWholesale);
}

function renderCartItems() {
    const container = document.getElementById('cartItems');
    const emptyEl   = document.getElementById('cartEmpty');
    const footerEl  = document.getElementById('cartFooter');

    if (cart.length === 0) {
        container.innerHTML = '';
        container.appendChild(emptyEl);
        emptyEl.style.display = 'block';
        if (footerEl) footerEl.style.display = 'none';
        return;
    }

    emptyEl.style.display = 'none';
    if (footerEl) footerEl.style.display = 'block';

    container.innerHTML = cart.map(item => `
        <div class="cart-item" id="ci-${item.id}">
            <div class="ci-emoji">${item.emoji}</div>
            <div class="ci-info">
                <div class="ci-name">${item.name}</div>
                <div class="ci-price">$${item.price.toFixed(2)} ${item.priceUnit}</div>
            </div>
            <div class="ci-qty">
                <button onclick="updateQty(${item.id},-1)">−</button>
                <span>${item.qty}</span>
                <button onclick="updateQty(${item.id},+1)">+</button>
            </div>
            <button class="ci-remove" onclick="removeFromCart(${item.id})" title="Eliminar">✕</button>
        </div>
    `).join('');
    // Re-append the empty div (hidden) so it stays in DOM
    container.appendChild(emptyEl);
}

function renderCartSummary(isWholesale) {
    const totals = getCartTotals(isWholesale);

    const subtotalEl  = document.getElementById('cartSubtotal');
    const totalEl     = document.getElementById('cartTotal');
    const discRowEl   = document.getElementById('discountRow');
    const discAmtEl   = document.getElementById('discountAmt');
    const tipEl       = document.getElementById('wholesaleTip');

    if (subtotalEl) subtotalEl.textContent = `$${totals.subtotal.toFixed(2)}`;
    if (totalEl)    totalEl.textContent    = `$${totals.total.toFixed(2)}`;

    if (discRowEl) {
        if (totals.discount > 0) {
            discRowEl.style.display = 'flex';
            if (discAmtEl) discAmtEl.textContent = `-$${totals.discount.toFixed(2)}`;
        } else {
            discRowEl.style.display = 'none';
        }
    }

    if (tipEl) {
        if (isWholesale && totals.discount === 0) {
            const next = WHOLESALE_TIERS[WHOLESALE_TIERS.length - 1];
            const needed = next.min - totals.totalQty;
            tipEl.textContent = needed > 0 ? `${needed} más para 5% desc.` : '';
        } else {
            tipEl.textContent = totals.discountLabel;
        }
    }
}

/* ===== OPEN / CLOSE CART ===== */
function openCart() {
    document.getElementById('cartSidebar').classList.add('open');
    document.getElementById('cartOverlay').classList.add('visible');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    document.getElementById('cartSidebar').classList.remove('open');
    document.getElementById('cartOverlay').classList.remove('visible');
    document.body.style.overflow = '';
}

/* ===== CHECKOUT ===== */
async function checkout() {
    if (cart.length === 0) return showToast('Tu carrito está vacío');

    const isWholesale = document.getElementById('wholesaleToggle')?.checked || false;
    const totals      = getCartTotals(isWholesale);

    const token = localStorage.getItem('bellota_token');

    if (!token) {
        showToast('Inicia sesión para realizar tu pedido');
        setTimeout(() => { window.location.href = 'login.html'; }, 1500);
        return;
    }

    const orderPayload = {
        items: cart.map(i => ({ product: i.id, quantity: i.qty, unitPrice: i.price })),
        wholesale: isWholesale,
        subtotal: totals.subtotal,
        discount: totals.discount,
        total: totals.total
    };

    try {
        const API_BASE = '';
        const res = await fetch(`${API_BASE}/api/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(orderPayload)
        });

        if (res.ok) {
            showToast('✅ ¡Pedido realizado con éxito!');
            cart.length = 0;
            updateCartUI();
            closeCart();
        } else {
            const err = await res.json();
            showToast(err.message || 'Error al procesar el pedido');
        }
    } catch (e) {
        // Backend unavailable demo
        showToast('✅ Pedido registrado (demo). Backend no disponible.');
        cart.length = 0;
        updateCartUI();
        closeCart();
    }
}

/* ===== SYNC TO BACKEND ===== */
async function syncCartToBackend() {
    // Silently sync cart state; no-op if backend not available
    try {
        const API_BASE = '';
        const token = localStorage.getItem('bellota_token');
        if (!token || !API_BASE) return;
        await fetch(`${API_BASE}/api/orders/cart`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ items: cart })
        });
    } catch (e) { /* silent */ }
}

/* ===== WHOLESALE FORM ===== */
async function submitWholesaleForm(e) {
    e.preventDefault();
    const name    = document.getElementById('wName').value.trim();
    const email   = document.getElementById('wEmail').value.trim();
    const product = document.getElementById('wProduct').value;
    const qty     = document.getElementById('wQty').value;

    if (!name || !email || !product) {
        return showToast('Por favor completa todos los campos requeridos');
    }

    const payload = { name, email, product, estimatedQty: parseInt(qty) || 0, type: 'wholesale_inquiry' };

    try {
        const API_BASE = '';
        const res = await fetch(`${API_BASE}/api/orders/wholesale`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (res.ok) {
            showToast('✅ Solicitud enviada. Te contactaremos en 24 hrs.');
            document.getElementById('wholesaleForm').reset();
        } else {
            showToast('✅ Solicitud registrada (demo).');
            document.getElementById('wholesaleForm').reset();
        }
    } catch (e) {
        showToast('✅ Solicitud registrada (demo). Te contactaremos pronto.');
        document.getElementById('wholesaleForm').reset();
    }
}

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('cartBtn').addEventListener('click', openCart);
    document.getElementById('cartClose').addEventListener('click', closeCart);
    document.getElementById('cartOverlay').addEventListener('click', closeCart);
    document.getElementById('shopNowBtn')?.addEventListener('click', closeCart);

    document.getElementById('wholesaleToggle')?.addEventListener('change', function() {
        renderCartSummary(this.checked);
    });

    document.getElementById('checkoutBtn')?.addEventListener('click', checkout);
    document.getElementById('wholesaleForm')?.addEventListener('submit', submitWholesaleForm);
});
