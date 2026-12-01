# 🌰 Bellota — Empaques Ecológicos

> Plataforma de comercio digital para empaques biodegradables: catálogo de productos, analizador de microplásticos, carrito de compras, pedidos mayoreo y panel de administración.

---

## Tabla de contenidos

1. [Descripción del proyecto](#descripción-del-proyecto)
2. [Problemática y público objetivo](#problemática-y-público-objetivo)
3. [Funcionalidades principales](#funcionalidades-principales)
4. [Arquitectura general](#arquitectura-general)
5. [Estructura del proyecto](#estructura-del-proyecto)
6. [Base de datos](#base-de-datos)
7. [Endpoints REST (CRUD)](#endpoints-rest-crud)
8. [Autenticación y autorización](#autenticación-y-autorización)
9. [Integración de API externa](#integración-de-api-externa)
10. [Instalación y ejecución local](#instalación-y-ejecución-local)
11. [Variables de entorno](#variables-de-entorno)
12. [Despliegue en Render](#despliegue-en-render)
13. [Pruebas](#pruebas)

---

## Descripción del proyecto

**Bellota** es una aplicación web full-stack que conecta a negocios y consumidores con empaques de cartón kraft ecológico. El nombre evoca la bellota: un empaque natural, resistente y biodegradable.

La aplicación incluye:
- Catálogo de productos con animaciones interactivas (Liquid Glass UI).
- Analizador de exposición a microplásticos: el usuario describe su negocio y obtiene un porcentaje de riesgo.
- Carrito de compras con descuentos por volumen.
- Sistema de pedidos mayoreo.
- Panel de administración para gestionar productos y pedidos.
- Integración con la API REST Countries para estadísticas de residuos plásticos por país.

---

## Problemática y público objetivo

**Problemática:** México genera más de 12 millones de toneladas de residuos plásticos al año. La mayoría de los negocios pequeños y medianos desconocen su nivel de exposición a microplásticos y no tienen acceso sencillo a alternativas ecológicas.

**Público objetivo:**
- Dueños de restaurantes, cafeterías y panaderías que desean migrar a empaques sin plástico.
- Empresas boutique y marcas de producto que buscan packaging premium con identidad ecológica.
- Consumidores finales interesados en conocer su huella plástica.

---

## Funcionalidades principales

| Funcionalidad | Descripción |
|---|---|
| Catálogo de empaques | 6 tipos de packaging kraft con animación de apertura en hover |
| Filtros de catálogo | Por tipo: Tubos / Cajas / Bolsas / Sets |
| Paginación de productos | Backend soporta `?page=N&limit=N&category=X` |
| Analizador de microplásticos | Formulario → score 0-100% + nivel de riesgo |
| Datos de país (API externa) | Estadísticas de plástico vía REST Countries API |
| Carrito de compras | Agregar, eliminar, actualizar cantidad, totales con IVA |
| Descuentos por volumen | 100+ pzas 5% · 500+ 15% · 2000+ 25% |
| Pedidos mayoreo | Formulario público sin login requerido |
| Inicio / cierre de sesión | JWT con persistencia en `localStorage` |
| Panel admin | Crear/editar/eliminar productos (solo rol admin) |
| Modo demo | Funciona offline sin backend (datos locales) |

---

## Arquitectura general

```
┌─────────────────────────────────────────────────────┐
│  Navegador (Frontend)                               │
│  HTML · CSS (Liquid Glass) · Vanilla JS             │
│  catalog.js / cart.js / analyzer.js / main.js       │
└────────────────┬────────────────────────────────────┘
                 │  HTTP REST (fetch / JSON)
                 ▼
┌─────────────────────────────────────────────────────┐
│  Backend (Node.js + Express.js)                     │
│  /api/auth  /api/products  /api/orders              │
│  /api/analyzer                                      │
│  Middleware: JWT · express-validator · rate-limit   │
└────────┬────────────────────────────┬───────────────┘
         │                            │
         ▼                            ▼
┌─────────────────┐       ┌───────────────────────────┐
│  MongoDB        │       │  API REST Countries        │
│  (Mongoose ODM) │       │  restcountries.com/v3.1   │
│  Users          │       │  (con fallback estático)  │
│  Products       │       └───────────────────────────┘
│  Orders         │
└─────────────────┘
```

---

## Estructura del proyecto

```
Bellota/
├── frontend/
│   ├── index.html          ← SPA principal
│   ├── login.html          ← Login / Registro
│   ├── css/
│   │   └── style.css       ← Liquid Glass UI, animaciones
│   └── js/
│       ├── catalog.js      ← Productos, filtros, modal
│       ├── cart.js         ← Carrito, checkout, mayoreo
│       ├── analyzer.js     ← Analizador microplásticos
│       └── main.js         ← Auth state, navbar, utilidades
│
├── backend/
│   ├── server.js           ← Punto de entrada, Express
│   ├── .env                ← Variables de entorno (NO subir)
│   ├── .env.example        ← Plantilla de variables
│   ├── seed.js             ← Datos iniciales de demostración
│   ├── models/
│   │   ├── User.js         ← Esquema usuario + bcrypt
│   │   ├── Product.js      ← Esquema producto + catálogo
│   │   └── Order.js        ← Esquema pedido / mayoreo
│   ├── routes/
│   │   ├── auth.js         ← Registro, login, perfil, usuarios
│   │   ├── products.js     ← CRUD productos
│   │   ├── orders.js       ← CRUD pedidos + cotizaciones
│   │   └── analyzer.js     ← Análisis y API externa
│   ├── middleware/
│   │   ├── auth.js         ← protect() y adminOnly()
│   │   └── errorHandler.js ← Manejador global de errores
│   ├── tests/
│   │   └── api.test.js     ← 21 pruebas Jest + Supertest
│   └── package.json
│
├── .gitignore
├── render.yaml             ← Configuración de despliegue en Render
├── PRUEBAS.md              ← Documentación de casos de prueba
├── CONSULTA_IA.md          ← Uso de herramientas de IA
└── README.md               ← Este archivo
```

---

## Base de datos

**Motor:** MongoDB · ODM: Mongoose

### Colección `users`

| Campo | Tipo | Descripción |
|---|---|---|
| `_id` | ObjectId | ID único generado por MongoDB |
| `name` | String | Nombre completo |
| `email` | String | Correo único, normalizado |
| `password` | String | Hash bcrypt (12 rounds) |
| `role` | String | `'user'` o `'admin'` |
| `active` | Boolean | Soft-delete (default: true) |
| `createdAt` | Date | Fecha de registro |

### Colección `products`

| Campo | Tipo | Descripción |
|---|---|---|
| `_id` | ObjectId | ID único |
| `name` | String | Nombre del producto |
| `category` | String | tubos · cajas · bolsas · sets |
| `description` | String | Descripción corta |
| `price` | Number | Precio base |
| `minQty` | Number | Cantidad mínima de pedido |
| `tags` | [String] | Etiquetas de búsqueda |
| `catalogo` | Object | Presentaciones, materiales, certificaciones |
| `active` | Boolean | Soft-delete (default: true) |

### Colección `orders`

| Campo | Tipo | Descripción |
|---|---|---|
| `_id` | ObjectId | ID único |
| `user` | ObjectId | Ref a `users` (nullable en mayoreo) |
| `type` | String | `'order'` o `'wholesale_inquiry'` |
| `items` | [Object] | `{ name, quantity, unitPrice }` |
| `total` | Number | Total calculado |
| `status` | String | pending · confirmed · cancelled |
| `createdAt` | Date | Fecha del pedido |

---

## Endpoints REST (CRUD)

### Base URL: `http://localhost:3000/api`

---

#### Autenticación — `/api/auth`

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/auth/register` | ❌ | Registrar nuevo usuario |
| POST | `/auth/login` | ❌ | Login · devuelve JWT |
| GET | `/auth/profile` | 🔑 user | Ver perfil propio |
| PUT | `/auth/profile` | 🔑 user | Actualizar nombre/contraseña |
| GET | `/auth/users` | 👑 admin | Listar todos los usuarios |
| DELETE | `/auth/users/:id` | 👑 admin | Desactivar usuario |

---

#### Productos — `/api/products`

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/products` | ❌ | Listar productos (paginación + filtros) |
| GET | `/products/:id` | ❌ | Ver un producto |
| POST | `/products` | 👑 admin | **Crear** producto |
| PUT | `/products/:id` | 👑 admin | **Actualizar** producto |
| DELETE | `/products/:id` | 👑 admin | **Eliminar** producto (soft-delete) |

**Parámetros de consulta para GET /products:**
```
?category=tubos   → filtrar por categoría
?search=kraft     → búsqueda por nombre
?page=1&limit=10  → paginación
```

**Respuesta GET /products:**
```json
{
  "products": [...],
  "total": 24,
  "page": 1,
  "pages": 3
}
```

---

#### Pedidos — `/api/orders`

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/orders` | 🔑 user | Listar pedidos propios (admin ve todos) |
| GET | `/orders/:id` | 🔑 user | Ver pedido (solo propio o admin) |
| POST | `/orders` | 🔑 user | **Crear** pedido |
| PUT | `/orders/:id` | 👑 admin | **Actualizar** estado del pedido |
| DELETE | `/orders/:id` | 🔑 user | **Cancelar** pedido (soft-delete) |
| POST | `/orders/wholesale` | ❌ | Enviar cotización mayoreo |

---

#### Analizador — `/api/analyzer`

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/analyzer/analyze` | ❌ | Calcula % exposición a microplásticos |
| GET | `/analyzer/country-data` | ❌ | Estadísticas plástico por país (API externa) |

**Body para POST /analyzer/analyze:**
```json
{
  "bizType": "restaurante",
  "waterSource": "garrafa_pet",
  "materials": ["unicel", "plastico_pet"],
  "description": "Taquería con vasos desechables"
}
```

**Respuesta:**
```json
{
  "exposurePct": 78,
  "riskLevel": "alto",
  "breakdown": { ... }
}
```

---

## Autenticación y autorización

**Mecanismo:** JSON Web Tokens (JWT)

**Flujo:**
1. Usuario envía credenciales a `POST /api/auth/login`.
2. Backend verifica contraseña con bcrypt y firma un JWT con `{ id, role }`.
3. Cliente almacena el token en `localStorage`.
4. En cada request protegida: `Authorization: Bearer <token>`.
5. El middleware `protect()` verifica la firma y adjunta `req.user`.
6. `adminOnly()` verifica que `req.user.role === 'admin'`.

**Roles y permisos:**

| Acción | user | admin |
|---|---|---|
| Ver catálogo | ✅ | ✅ |
| Usar analizador | ✅ | ✅ |
| Crear pedido | ✅ | ✅ |
| Ver pedidos propios | ✅ | ✅ |
| Ver todos los pedidos | ❌ | ✅ |
| Crear/editar/eliminar productos | ❌ | ✅ |
| Listar/desactivar usuarios | ❌ | ✅ |

**Credenciales de demostración:**
```
Admin: admin@bellota.mx / admin123
User:  user@bellota.mx  / user123
```
> Ejecutar `npm run seed` para crear estos usuarios en la base de datos.

---

## Integración de API externa

**API:** [REST Countries v3.1](https://restcountries.com/v3.1)

**Propósito:** Obtener información general del país del usuario para contextualizar las estadísticas de residuos plásticos en el analizador de microplásticos.

**Endpoint en Bellota:**
```
GET /api/analyzer/country-data?country=mexico
```

**Implementación (`routes/analyzer.js`):**
- Se usa `import()` dinámico para `node-fetch` v3 (módulo ESM).
- Timeout de 6 segundos con `AbortSignal.timeout(6000)`.
- Si la API falla: fallback con datos estáticos de México.

**Datos retornados:**
```json
{
  "country": "Mexico",
  "population": 128932753,
  "flag": "🇲🇽",
  "plasticStats": [
    { "label": "Residuos plásticos al año", "value": "12.0 M toneladas" },
    { "label": "Plástico de un solo uso", "value": "~45% del total" },
    ...
  ]
}
```

---

## Instalación y ejecución local

### Requisitos previos
- Node.js 18+
- MongoDB 6+ (local o MongoDB Atlas)

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/TU_USUARIO/bellota.git
cd bellota

# 2. Instalar dependencias del backend
cd backend
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus valores

# 4. Poblar base de datos con datos demo
npm run seed

# 5. Iniciar servidor
npm start
# El servidor corre en http://localhost:3000
```

La aplicación sirve el frontend de forma estática en `http://localhost:3000`.

---

## Variables de entorno

Archivo: `backend/.env` (nunca subir al repositorio)

| Variable | Ejemplo | Descripción |
|---|---|---|
| `PORT` | `3000` | Puerto del servidor |
| `MONGODB_URI` | `mongodb://localhost:27017/bellota` | URI de conexión a MongoDB |
| `JWT_SECRET` | `tu_clave_secreta_larga` | Clave para firmar tokens JWT |
| `JWT_EXPIRES_IN` | `7d` | Duración del token |
| `CORS_ORIGIN` | `http://localhost:3000` | Origen permitido para CORS |
| `NODE_ENV` | `development` | Entorno de ejecución |

---

## Despliegue en Render

Render.com ofrece un nivel gratuito compatible con Node.js sin tarjeta de crédito.

### Paso 1: MongoDB Atlas (base de datos en la nube)
1. Crear cuenta gratuita en [mongodb.com/atlas](https://mongodb.com/atlas).
2. Crear un cluster M0 (gratuito).
3. Crear usuario de base de datos y anotar la URI de conexión.
4. En Network Access: agregar `0.0.0.0/0` para permitir conexiones desde Render.

### Paso 2: GitHub
1. Subir el proyecto a un repositorio GitHub.
2. Asegurarse de que `.env` está en `.gitignore` (no subir credenciales).

### Paso 3: Render
1. Crear cuenta en [render.com](https://render.com).
2. New → Web Service → conectar repositorio GitHub.
3. Configuración:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
4. En Environment Variables agregar:
   - `MONGODB_URI` → URI de MongoDB Atlas
   - `JWT_SECRET` → cadena aleatoria larga
   - `NODE_ENV` → `production`
   - `CORS_ORIGIN` → `https://tu-app.onrender.com`
5. Click en **Deploy**.

La URL de despliegue tendrá el formato: `https://bellota-app.onrender.com`

> **Nota:** En el plan gratuito de Render el servidor se detiene tras 15 minutos de inactividad. La primera petición puede tardar ~30 segundos en arrancar.

---

## Pruebas

```bash
cd backend
npm test
```

**Resultado:** 21/21 pruebas pasando.

Ver [PRUEBAS.md](./PRUEBAS.md) para la documentación completa de casos de prueba, resultados y correcciones realizadas.

---

## Uso de IA

Ver [CONSULTA_IA.md](./CONSULTA_IA.md) para la documentación de las consultas realizadas a herramientas de inteligencia artificial y las adaptaciones aplicadas.

---

## Capturas de pantalla

*(Agregar capturas en carpeta `evidencias/` y referenciarlas aquí)*

---

*Proyecto escolar — Desarrollo Full-Stack*
