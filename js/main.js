/* ================================================================
   main.js — Comportamiento general UI: navbar, toast, auth state
   ================================================================ */

const API_BASE = '';

/* ===== TOAST ===== */
function showToast(message, duration = 3000) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), duration);
}

/* ===== NAVBAR SCROLL ===== */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;
    const onScroll = () => {
        navbar.classList.toggle('scrolled', window.scrollY > 30);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
}

/* ===== HAMBURGER MENU ===== */
function initHamburger() {
    const btn   = document.getElementById('hamburger');
    const links = document.getElementById('navLinks');
    if (!btn || !links) return;

    btn.addEventListener('click', () => {
        const open = links.classList.toggle('mobile-open');
        btn.setAttribute('aria-expanded', open);
    });

    // Close on nav link click
    links.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => links.classList.remove('mobile-open'));
    });
}

/* ===== SMOOTH ACTIVE NAV ===== */
function initActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const links    = document.querySelectorAll('.nav-links a[href^="#"]');
    if (!links.length) return;

    const obs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                links.forEach(l => l.classList.remove('active'));
                const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
                if (active) active.classList.add('active');
            }
        });
    }, { threshold: 0.4 });

    sections.forEach(s => obs.observe(s));
}

/* ===== AUTH STATE ===== */
function checkAuth() {
    const token = localStorage.getItem('bellota_token');
    const user  = JSON.parse(localStorage.getItem('bellota_user') || 'null');
    const loginBtn = document.querySelector('.btn-nav-login');

    if (token && user && loginBtn) {
        loginBtn.textContent = user.name ? user.name.split(' ')[0] : 'Mi cuenta';
        loginBtn.href = 'login.html';
    }
}

async function verifyToken() {
    const token = localStorage.getItem('bellota_token');
    if (!token || !API_BASE) return;
    try {
        const res = await fetch(`${API_BASE}/api/auth/profile`, {
            headers: { 'Authorization': `Bearer ${token}` },
            signal: AbortSignal.timeout(4000)
        });
        if (!res.ok) {
            localStorage.removeItem('bellota_token');
            localStorage.removeItem('bellota_user');
        }
    } catch (e) { /* backend unavailable */ }
}

/* ===== CAPSULE LAYER ANIMATION ===== */
function initCapsuleAnimation() {
    const layers = document.querySelectorAll('.capsule-layer');
    if (!layers.length) return;

    let activeIdx = 0;
    setInterval(() => {
        layers.forEach((l, i) => {
            l.style.transform = i === activeIdx ? 'scaleX(1.04)' : 'scaleX(1)';
            l.style.transition = 'transform 0.4s ease';
            l.querySelector('.layer-label').style.opacity = i === activeIdx ? '1' : '0.6';
        });
        activeIdx = (activeIdx + 1) % layers.length;
    }, 1200);
}

/* ===== SCROLL REVEAL ===== */
function initScrollReveal() {
    const els = document.querySelectorAll('.glass-card, .info-block, .pkg-card-wrap, .tier-card, .about-card');
    if (!window.IntersectionObserver) return;

    const obs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });

    els.forEach((el, i) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(24px)';
        el.style.transition = `opacity 0.5s ease ${i * 0.05}s, transform 0.5s ease ${i * 0.05}s`;
        obs.observe(el);
    });
}

/* ===== BOX ANIMATION PAUSE ON FLIP ===== */
function initBoxAnimPause() {
    document.querySelectorAll('.pkg-card-wrap').forEach(wrap => {
        const box = wrap.querySelector('.pkg-3d-box');
        if (!box) return;
        wrap.addEventListener('mouseenter', () => {
            box.style.animationPlayState = 'paused';
        });
        wrap.addEventListener('mouseleave', () => {
            box.style.animationPlayState = 'running';
        });
    });
}

/* ===== GAUGE ANIMATION HELPER ===== */
function animateGauge(targetPct) {
    const ring  = document.getElementById('gaugeRing');
    const label = document.getElementById('gaugePct');
    if (!ring || !label) return;

    let current = 0;
    const step  = targetPct / 40;
    const timer = setInterval(() => {
        current = Math.min(current + step, targetPct);
        ring.style.background = `conic-gradient(${getRiskColor(current)} ${current}%, rgba(93,64,55,0.1) 0%)`;
        label.textContent = Math.round(current) + '%';
        if (current >= targetPct) clearInterval(timer);
    }, 20);
}

function getRiskColor(pct) {
    if (pct >= 65) return '#DC2626';
    if (pct >= 35) return '#B45309';
    return '#2D6A4F';
}

// Make animateGauge available to analyzer.js
window.animateGauge = animateGauge;

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initHamburger();
    initActiveNav();
    checkAuth();
    verifyToken();
    initCapsuleAnimation();
    initScrollReveal();
    initBoxAnimPause();
});
