# 📝 App de Notas — Módulo 4

## Objetivo del proyecto (Lección 1 — Kickoff)

Una app de notas con **base de datos real (PostgreSQL)**, un **backend en Node/Express
estructurado por capas**, persistencia en base de datos (nada en memoria), una **API REST
completa** (crear, leer, editar y eliminar notas, con subida de imágenes) y despliegue del
backend a **Railway** con Postgres gestionado. La base de datos corre en **Docker** en
desarrollo, y la aplicación se empaqueta con **Dockerfile + docker compose**. Sobre el
backend, un **frontend en React + TypeScript** consume la API.

## Requisitos del máster y cómo se cumplen

| Requisito | Dónde |
|---|---|
| CRUD de notas (crear, leer, editar, eliminar) | `backend/` — API REST completa |
| Persistencia real en base de datos SQL | PostgreSQL 16 en Docker + `pg` |
| Backend estructurado | Capas: `routes → controllers → services → repositories → db` |
| Dockerfile funciona | `backend/Dockerfile` + `docker-compose.yml` (stack `db` + `api`) |
| Desplegado en Railway | Servicio API + Postgres gestionado de Railway |
| (Extra) Frontend React + TypeScript | `frontend/`, desplegado en Netlify |

## Estructura

```
app-notas/
├── README.md                    ← este archivo
├── infraestructura/
│   ├── postgres/                ← docker compose de Postgres 16 (se levanta 1 vez)
│   └── db/                      ← schema.sql (Lección 4) y seed.sql (Lección 5)
├── backend/                     ← API Node/Express por capas
│   ├── server.js                ← punto de entrada (CORS + rutas + errores)
│   ├── db/pool.js               ← conexión a Postgres
│   ├── routes/                  ← endpoints + middlewares (validación, upload)
│   ├── controllers/             ← manejan la petición/respuesta HTTP
│   ├── services/                ← lógica de negocio
│   ├── repositories/            ← acceso a la base de datos (SQL)
│   ├── uploads/                 ← imágenes subidas (solo desarrollo)
│   └── Dockerfile
├── docker-compose.yml           ← stack completo: db + api (Lección 24)
└── frontend/                    ← SPA React + TypeScript que consume la API
```

## Puesta en marcha

```bash
# 1. Base de datos (una sola vez)
cd infraestructura/postgres
cp .env.example .env
docker compose up -d
cd ../..
# ⚠️ En Windows PowerShell: sin estas dos líneas, las tildes/ñ se cargan como
# «?» (PS 5.1 envía la tubería a programas externos en ASCII por defecto).
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
Get-Content infraestructura/db/schema.sql | docker compose -f infraestructura/postgres/docker-compose.yml exec -T db psql -U notas -d notas
Get-Content infraestructura/db/seed.sql   | docker compose -f infraestructura/postgres/docker-compose.yml exec -T db psql -U notas -d notas

# 2. Backend
cd backend
npm install
cp .env.example .env
npm run dev          # http://localhost:3000

# 3. Frontend (otra terminal)
cd frontend
npm install
npm run dev          # http://localhost:5173 (proxia /notas → :3000)
```
