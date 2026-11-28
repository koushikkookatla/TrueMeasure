# Cloud Deployment Guide

This monorepo is configured for zero-error deployment using **Supabase** (PostgreSQL), **Render** (Docker backend), and **Vercel** (React SPA frontend).

---

## 1. Database — Supabase PostgreSQL

1. Create a new Supabase project.
2. Go to **Project Settings → Database → Connection string (URI)** (use Session Pooler or Direct URI).
3. Keep the JDBC URL ready:
   ```
   jdbc:postgresql://<HOST>:<PORT>/postgres?sslmode=require
   ```
   *(Hibernate `ddl-auto=update` will automatically create tables and `DataSeeder` will seed demo accounts, inspectors, and sample certificates on first boot.)*

---

## 2. Backend — Render (Docker Web Service)

- **Root Directory:** `backend`
- **Runtime:** `Docker` (uses `backend/Dockerfile`)
- **Health Check Path:** `/api/health`

### Required Render Environment Variables

| Variable | Example / Description |
|---|---|
| `PORT` | `8080` |
| `DB_URL` | `jdbc:postgresql://<HOST>:<PORT>/postgres?sslmode=require` |
| `DB_USERNAME` | `postgres.<project-ref>` (or `postgres`) |
| `DB_PASSWORD` | Your Supabase database password |
| `DB_DRIVER` | `org.postgresql.Driver` |
| `JWT_SECRET` | Base64-encoded 256-bit secret key |
| `CERT_HASH_SECRET` | Strong random salt string for SHA-256 certificate integrity |
| `FRONTEND_URL` | `https://<your-vercel-app>.vercel.app` *(no trailing slash needed)* |

---

## 3. Frontend — Vercel (Vite React SPA)

- **Root Directory:** `frontend`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Routing:** Configured in `frontend/vercel.json` so direct QR code links (`/verify/CERT-2026-000001`) resolve without 404.

### Required Vercel Environment Variables

| Variable | Example / Description |
|---|---|
| `VITE_API_BASE_URL` | `https://<your-render-service>.onrender.com/api` |

---

## 4. Demo Accounts (Seeded Automatically)

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@verifyportal.com` | `Admin@123` |
| **Applicant** | `applicant@apexlabs.com` | `Applicant@123` |
| **User** | `user@auditcheck.com` | `User@123` |
