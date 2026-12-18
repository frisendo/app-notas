# LEEME — Entrega del proyecto

## Datos de la entrega

| | |
|---|---|
| **Alumno** | Javier de Frutos Torrijos |
| **Proyecto** | App de notas con base de datos (Módulo 4) |
| **Repositorio** | https://github.com/frisendo/app-notas |
| **API desplegada (Railway)** | https://api-production-c048530b.up.railway.app |
| **Frontend desplegado (Netlify)** | https://frisendo-app-notas.netlify.app |

---

## 1. Requisitos del módulo y cómo se cumplen

### ✅ La app permite crear, leer, editar y eliminar notas

API REST completa sobre `/notas`:

| Método | Ruta | Acción |
|---|---|---|
| GET | `/notas` | Lista (ordenada por fecha de creación, la más nueva primero) |
| GET | `/notas/:id` | Una nota |
| POST | `/notas` | Crear |
| PUT | `/notas/:id` | Reemplazo completo |
| PATCH | `/notas/:id` | Actualización parcial |
| DELETE | `/notas/:id` | Eliminar (responde 204) |
| POST | `/notas/:id/imagen` | Adjuntar imagen (multipart, con Multer) |
| GET | `/usuarios` | Autores (para el selector del formulario) |

El frontend (React + TypeScript) consume todo: crear, listar, editar, eliminar y subir imágenes.

### ✅ Los datos persisten en una base de datos, no en memoria

- **PostgreSQL 16**: en desarrollo en un contenedor Docker (`infraestructura/postgres/docker-compose.yml`) y en producción como **Postgres gestionado de Railway**.
- El backend se conecta con la librería `pg` (`backend/db/pool.js`); el estado vive en las tablas — si reinicias el servidor, los datos siguen ahí.
- Esquema (Lección 4): `usuarios` → `notas` (1:N, `ON DELETE CASCADE`), `etiquetas` y `nota_etiquetas` (N:M), índice en `notas.usuario_id`.

### ✅ El backend está estructurado

Estructura por capas (Lección 16), cada una con una sola responsabilidad:

```
routes/        → define los endpoints y los middlewares (validación, upload)
controllers/   → traducen HTTP: reciben (req, res), responden con el código correcto
services/      → lógica de negocio (whitelist de campos editables, reglas)
repositories/  → el único sitio con SQL (siempre con parámetros $1, $2… → sin inyección)
db/pool.js     → conexión única a Postgres
```

Además: middlewares de validación (`validar-nota.middleware.js`), manejador de errores central en `server.js` (un `:id` no numérico responde 400, un fallo de BD responde 500 limpio) y CORS configurado por variable de entorno.

### ✅ El Dockerfile funciona correctamente

- `backend/Dockerfile` (node:22-alpine) construye la imagen de la API — es la que usa **Railway** en producción.
- `docker-compose.yml` (raíz) levanta el stack completo **db + api** con healthcheck y red interna de Docker:

```bash
docker compose up -d --build
# → http://localhost:3000/notas responde con el CRUD completo
```

Verificado: CRUD completo contra los contenedores antes de desplegar.

### ✅ El backend está desplegado en Railway

- Servicio **api** construido con el Dockerfile del repo y conectado a un **PostgreSQL gestionado** de Railway mediante la variable `DATABASE_URL` (referencia `${{Postgres.DATABASE_URL}}` — la contraseña nunca viaja en el código).
- Dominio público: `https://api-production-c048530b.up.railway.app`
- `PORT` explícito, `CORS_ORIGIN` limitado al dominio del frontend.
- Esquema y datos cargados con `backend/cargar-bd.mjs` (ejecuta SQL dentro del contenedor vía `railway ssh`, porque el Postgres solo es accesible en la red privada de Railway).

### ✅ (Extra) Frontend React + TypeScript desplegado

SPA en **Netlify** (https://frisendo-app-notas.netlify.app) que consume la API de Railway. La URL de la API se inyecta en el build con `VITE_API_URL` (valor público, no secreto). CORS del backend limitado a ese origen exacto.

---

## 2. Cómo ejecutar el proyecto en local

Requisitos: Node.js 20+, Docker.

```bash
# 1. Base de datos (una sola vez)
cd infraestructura/postgres
cp .env.example .env
docker compose up -d
cd ../..
# ⚠️ Windows PowerShell: fuerza UTF-8 en la tubería o las tildes se cargan como «?»
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
Get-Content infraestructura/db/schema.sql | docker compose -f infraestructura/postgres/docker-compose.yml exec -T db psql -U notas -d notas
Get-Content infraestructura/db/seed.sql   | docker compose -f infraestructura/postgres/docker-compose.yml exec -T db psql -U notas -d notas

# 2. Backend  →  http://localhost:3000
cd backend
npm install
cp .env.example .env
npm start

# 3. Frontend (otra terminal)  →  http://localhost:5173
cd frontend
npm install
npm run dev        # el proxy de Vite envía /notas, /usuarios y /uploads al backend
```

Alternativa todo-en-Docker (sin pasos 1-2):

```bash
docker compose up -d --build       # db + api desde el Dockerfile
# cargar esquema y datos contra la BD del stack:
# ⚠️ Windows PowerShell: fuerza UTF-8 en la tubería o las tildes se cargan como «?»
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
Get-Content infraestructura/db/schema.sql | docker compose exec -T db psql -U notas -d notas
Get-Content infraestructura/db/seed.sql   | docker compose exec -T db psql -U notas -d notas
```

---

## 3. Estructura del proyecto

```
app-notas/
├── README.md                    ← objetivos y puesta en marcha
├── LEEME.md                     ← este archivo (entrega)
├── docker-compose.yml           ← stack completo db + api (requisito Docker)
├── infraestructura/
│   ├── postgres/                ← Postgres 16 en Docker (desarrollo)
│   └── db/                      ← schema.sql y seed.sql
├── backend/
│   ├── server.js                ← Express: CORS, rutas y errores
│   ├── Dockerfile               ← imagen de producción (la usa Railway)
│   ├── cargar-bd.mjs            ← utilidad: carga SQL en la BD remota de Railway
│   ├── db/pool.js
│   ├── routes/                  ← notas.routes.js, usuarios.routes.js + middlewares
│   ├── controllers/             ← notas, usuarios
│   ├── services/                ← notas, usuarios
│   ├── repositories/            ← SQL (notas, usuarios)
│   └── uploads/                 ← imágenes subidas (solo desarrollo)
└── frontend/
    ├── netlify.toml             ← build + SPA redirects
    └── src/
        ├── App.tsx              ← formulario + lista (crear/editar/borrar/imagen)
        ├── api.ts               ← cliente fetch con manejo de errores
        ├── types.ts             ← Nota, Usuario
        └── index.css
```

---

## 4. Decisiones técnicas destacadas

- **SQL siempre parametrizado** en el repositorio: el texto de la query nunca incluye valores del usuario → sin inyección SQL.
- **PATCH con whitelist**: el servicio traduce solo los campos permitidos (`usuarioId, titulo, contenido`) a columnas; cualquier clave extra del body se ignora.
- **Errores con contrato**: la API responde `{ "error": "mensaje" }` con el código HTTP correcto (400 validación, 404 no encontrado, 500 interno); el frontend muestra ese mensaje tal cual.
- **Secrets fuera del código**: `DATABASE_URL` vive en `.env` (gitignored) en local y en las variables de Railway en producción; el repo solo lleva `.env.example`.
- **Uploads con Multer** en disco para desarrollo; documentado que en producción el sistema de ficheros es efímero y lo correcto sería S3/Cloudinary (Lección 17).
- **CORS mínimo**: solo el origen del frontend desplegado puede llamar a la API.

---

## 5. Prueba rápida de la API desplegada

```bash
curl https://api-production-c048530b.up.railway.app/notas          # lista
curl https://api-production-c048530b.up.railway.app/notas/1        # una nota
curl -X POST https://api-production-c048530b.up.railway.app/notas \
  -H "Content-Type: application/json" \
  -d '{"usuarioId":1,"titulo":"Hola","contenido":"Desde curl"}'
```

O directamente desde el navegador: https://frisendo-app-notas.netlify.app
