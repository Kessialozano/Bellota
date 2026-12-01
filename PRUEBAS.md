# Documentación de Pruebas — Bellota

## Herramienta utilizada

**Jest 29 + Supertest 6** · Archivo: `backend/tests/api.test.js`

Ejecutar: `npm test` (desde el directorio `backend/`)

---

## Resultados globales

```
Test Suites: 1 passed, 1 total
Tests:       21 passed, 21 total
Time:        ~31 s
```

---

## Casos de prueba

### 1. Health Check

| # | Caso | Entrada | Resultado esperado | Estado |
|---|------|---------|-------------------|--------|
| 1 | GET /api retorna 200 | — | `{ message: /Bellota/i }` | ✅ PASS |

---

### 2. Autenticación — Registro

| # | Caso | Entrada | Resultado esperado | Estado |
|---|------|---------|-------------------|--------|
| 2 | Rechaza registro sin nombre | `{ email, password }` | HTTP 400 | ✅ PASS |
| 3 | Rechaza correo inválido | `{ name, email: 'no-es-correo', password }` | HTTP 400 | ✅ PASS |
| 4 | Rechaza contraseña < 6 chars | `{ name, email, password: '123' }` | HTTP 400 | ✅ PASS |

---

### 3. Autenticación — Login

| # | Caso | Entrada | Resultado esperado | Estado |
|---|------|---------|-------------------|--------|
| 5 | Rechaza sin email | `{ password }` | HTTP 400 | ✅ PASS |
| 6 | Credenciales incorrectas | `{ email: 'noexiste@test.com', password: 'wrong' }` | HTTP 401 | ✅ PASS |

---

### 4. Productos

| # | Caso | Entrada | Resultado esperado | Estado |
|---|------|---------|-------------------|--------|
| 7 | Lista de productos | GET /api/products | HTTP 200, `{ products: [] }` | ✅ PASS |
| 8 | Filtro por categoría | GET /api/products?category=kraft | HTTP 200 | ✅ PASS |
| 9 | Paginación | GET /api/products?page=1&limit=5 | HTTP 200, `{ page, pages }` | ✅ PASS |
| 10 | Crear producto sin token | POST /api/products `{ name... }` | HTTP 401 | ✅ PASS |

---

### 5. Analizador de Microplásticos

| # | Caso | Entrada | Resultado esperado | Estado |
|---|------|---------|-------------------|--------|
| 11 | Retorna porcentaje de exposición | `{ bizType: 'restaurante', materials: ['unicel','plastico_pet'] }` | HTTP 200, `{ exposurePct: 0-100 }` | ✅ PASS |
| 12 | Restaurante con unicel = exposición alta | `{ bizType: 'restaurante', materials: ['unicel','pvc','nylon'] }` | `exposurePct > 60` | ✅ PASS |
| 13 | Negocio eco = exposición baja | `{ bizType: 'hogar', materials: ['kraft','bagazo'] }` | `exposurePct < 25` | ✅ PASS |
| 14 | Rechaza petición sin bizType | `{ materials: ['unicel'] }` | HTTP 400 | ✅ PASS |
| 15 | Incluye riskLevel en respuesta | `{ bizType: 'hogar', materials: ['carton'] }` | `riskLevel` ∈ ['bajo','moderado','alto'] | ✅ PASS |

---

### 6. API Externa — Datos de País

| # | Caso | Entrada | Resultado esperado | Estado |
|---|------|---------|-------------------|--------|
| 16 | Datos de país con fallback | GET /api/analyzer/country-data?country=mexico | HTTP 200, `{ country, plasticStats: [] }` | ✅ PASS |

---

### 7. Órdenes — Protección de rutas

| # | Caso | Entrada | Resultado esperado | Estado |
|---|------|---------|-------------------|--------|
| 17 | Crear orden sin auth | POST /api/orders `{ items, total }` | HTTP 401 | ✅ PASS |
| 18 | Listar órdenes sin token | GET /api/orders | HTTP 401 | ✅ PASS |

---

### 8. Consulta Mayoreo (público)

| # | Caso | Entrada | Resultado esperado | Estado |
|---|------|---------|-------------------|--------|
| 19 | Rechaza sin nombre | POST /api/orders/wholesale `{ email, product }` | HTTP 400 | ✅ PASS |
| 20 | Rechaza correo inválido | POST /api/orders/wholesale `{ name, email: 'no-valido' }` | HTTP 400 | ✅ PASS |

---

### 9. Rutas no existentes

| # | Caso | Entrada | Resultado esperado | Estado |
|---|------|---------|-------------------|--------|
| 21 | 404 para ruta desconocida | GET /api/no-existe-ruta | HTTP 404 | ✅ PASS |

---

## Verificaciones de seguridad realizadas

| Verificación | Resultado |
|---|---|
| Rutas protegidas requieren JWT válido | ✅ Confirmado (pruebas 10, 17, 18) |
| Validación de entrada con express-validator | ✅ Confirmado (pruebas 2-5, 19-20) |
| Contraseñas almacenadas con bcrypt (12 rounds) | ✅ Verificado en `models/User.js` |
| JWT_SECRET en variable de entorno, no en código | ✅ Verificado en `.env` |
| Rate limiting: 100 req / 15 min | ✅ Configurado en `server.js` |
| Errores de Mongoose (CastError, ValidationError, duplicate key) manejados | ✅ Verificado en `middleware/errorHandler.js` |

---

## Correcciones realizadas durante pruebas

1. **Mock de Mongoose con `Schema.Types`:** El mock inicial no exponía `Types.ObjectId`, causando error en los modelos. Se agregó `MockSchema.Types = { ObjectId: String, Mixed: {} }`.
2. **Métodos encadenados de Mongoose:** `.find().skip().limit()` fallaba porque el mock devolvía un objeto simple. Se reemplazó con un Proxy que soporta cadenas arbitrarias y resuelve como Promise.
3. **Conteo de pruebas:** El conteo inicial era 17; al corregir los dos puntos anteriores se alcanzaron 21/21.
