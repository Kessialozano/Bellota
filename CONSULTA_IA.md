# Uso de Herramientas de Inteligencia Artificial

## Proyecto: Bellota — Empaques Ecológicos

---

## Herramienta utilizada

**Claude Code (Anthropic)** — Asistente de IA integrado en el entorno de desarrollo.

---

## Problemas resueltos con apoyo de IA

### 1. Configuración del mock de Mongoose para pruebas Jest

**Problema:** Las pruebas fallaban con `TypeError: Cannot read properties of undefined (reading 'ObjectId')` y los métodos encadenados de Mongoose (`.find().skip().limit().sort()`) lanzaban `is not a function`.

**Consulta realizada:** Se solicitó un mock de Mongoose compatible con cadenas de métodos y sin conexión real a base de datos.

**Propuesta de IA:**
```javascript
const chainable = (resolveVal) => {
    const chain = new Proxy({}, {
        get(_, prop) {
            if (prop === 'then' || prop === 'catch' || prop === 'finally') {
                return Promise.resolve(resolveVal)[prop].bind(Promise.resolve(resolveVal));
            }
            return () => chain;
        }
    });
    return chain;
};
```

**Adaptaciones realizadas:**
- Se agregó `Schema.Types = { ObjectId: String, Mixed: {} }` como propiedad estática de la clase MockSchema para resolver el error de ObjectId.
- Se integró el mock dentro del bloque `jest.mock('mongoose', () => {...})` existente en `tests/api.test.js`.
- Se validó que los 21 casos de prueba pasaran correctamente antes de integrar.

---

### 2. Integración de API externa con node-fetch (módulo ESM en contexto CJS)

**Problema:** `node-fetch` v3 es ESM-only y lanzaba `Error [ERR_REQUIRE_ESM]` al usar `require('node-fetch')` en un proyecto CommonJS.

**Consulta realizada:** Cómo usar `node-fetch` v3 desde un servidor Express con `require()`.

**Propuesta de IA:**
```javascript
const { default: fetch } = await import('node-fetch');
```

**Adaptaciones realizadas:**
- Se aplicó el `import()` dinámico dentro del handler async de Express en `routes/analyzer.js`.
- Se añadió `AbortSignal.timeout(6000)` para timeout de 6 segundos.
- Se implementó bloque try/catch con fallback a datos estáticos de México si la API falla.
- Se verificó que el endpoint `/api/analyzer/country-data` respondiera correctamente tanto con API disponible como con fallback.

---

### 3. Animaciones CSS para empaques (elevación + apertura)

**Problema:** Se necesitaba reemplazar la animación de flip-card 3D por una animación donde el empaque se eleva y se "abre" al pasar el cursor.

**Consulta realizada:** Cómo implementar animaciones CSS de elevación con apertura de tapa usando `cubic-bezier` spring y `translateY`.

**Propuesta de IA:**
```css
.card:hover { transform: translateY(-16px); }
.card:hover .lid { transform: translateY(-28px) rotate(-8deg); }
```

**Adaptaciones realizadas:**
- Se aplicaron 6 tipos distintos de empaques (tubo cilíndrico, set tubos, caja kraft, vaso plegable, bolsa gourmet, set natural), cada uno con su propio elemento de apertura.
- Se ajustó `cubic-bezier(0.34, 1.56, 0.64, 1)` para simular física de resorte.
- Se añadieron `transition-delay` escalonados para el set de tubos (0.04s, 0.1s, 0.16s).
- Se agregó `perspective: 500px` en la caja kraft para el efecto `rotateX(-65deg)`.

---

## Reflexión sobre el uso de IA

Las propuestas generadas por IA sirvieron como punto de partida técnico. En todos los casos se realizó:
1. Revisión del código propuesto antes de integrarlo.
2. Adaptación a la estructura y nomenclatura del proyecto Bellota.
3. Validación mediante pruebas (Jest) o inspección visual en el navegador.
4. No se compartió información sensible (contraseñas, JWT_SECRET, URIs de BD) durante las consultas.
