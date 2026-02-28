# Ideas App

App de ideas con frontend React (Vite) y backend Node.js + PostgreSQL.

## Requisitos

- Node.js 18+
- PostgreSQL

## Base de datos

1. Crea una base de datos en PostgreSQL:

```bash
createdb ideas_db
```

2. Crea la tabla ejecutando el schema:

```bash
psql ideas_db < backend/schema.sql
```

O desde `psql`:

```sql
\i backend/schema.sql
```

## Backend

1. Entra en la carpeta del backend:

```bash
cd backend
```

2. Copia el ejemplo de variables de entorno y edítalo con tu `DATABASE_URL`:

```bash
cp .env.example .env
```

En `.env` define por ejemplo:

```
DATABASE_URL=postgresql://usuario:password@localhost:5432/ideas_db
PORT=3001
```

3. Instala dependencias y arranca:

```bash
npm install
npm run dev
```

El backend quedará en **http://localhost:3001**. La API está bajo `/api` (ej: `GET http://localhost:3001/api/ideas`).

## Frontend

1. En la raíz del proyecto, crea o edita `.env` con la URL del backend:

```
VITE_API_URL=http://localhost:3001/api
```

(Si no la pones, el frontend usa por defecto `http://localhost:3001/api`.)

2. Instala dependencias y arranca:

```bash
npm install
npm run dev
```

Abre la URL que muestre Vite (normalmente http://localhost:5173).

## Resumen

| Parte     | Comando       | URL              |
|----------|----------------|------------------|
| Backend  | `cd backend && npm run dev` | http://localhost:3001 |
| Frontend | `npm run dev`  | http://localhost:5173 |
| API      | -              | http://localhost:3001/api/ideas |

La app ya no usa Supabase; todo el backend es Express + PostgreSQL.
