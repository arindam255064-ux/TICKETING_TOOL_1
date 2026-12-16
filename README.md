# TICKETING_TOOL

## Ticketing Tool

A ticketing portal built with React, Vite, Node.js, Express, Prisma and PostgreSQL.

## Technology Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: PostgreSQL
- ORM: Prisma
- Authentication: JWT

## Run Backend

```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

Configure the local database connection and required environment variables in `backend/.env`.

## Run Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Security

Before production use, complete appropriate security reviews and obtain formal approval. Production should use secure authentication, MFA, HTTPS, managed secrets, monitoring, backups and security testing.