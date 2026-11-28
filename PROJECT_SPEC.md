# Online Instrument Verification & Certificate Portal

## Project Overview
A full-stack web application for managing calibration/verification of measuring instruments, issuing digital certificates with QR-code–based public verification.

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Backend** | Spring Boot (Maven, Java 17) | 3.4.5 |
| **Frontend** | React + Vite + Tailwind CSS | React 18 / Vite 5 |
| **Auth** | Stateless JWT (JJWT 0.12.6) | — |
| **Database (local)** | H2 (file-persisted, PostgreSQL compat mode) | — |
| **Database (prod)** | Supabase PostgreSQL | — |
| **PDF** | OpenPDF 2.0.3 (`com.lowagie.text.*`) | — |
| **QR Code** | ZXing 3.5.3 | — |

## Architecture

```
Codegnan_Hackathon/
├── PROJECT_SPEC.md
├── .gitignore
├── backend/                          # Spring Boot API
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/portal/instrument/
│       │   ├── InstrumentPortalApplication.java
│       │   ├── enums/                # Role, RequestType, RequestStatus, InspectionResult, CertificateStatus
│       │   ├── entity/               # User, Inspector, Instrument, VerificationRequest,
│       │   │                         #   InspectionReport, Certificate, AuditLog
│       │   ├── repository/           # JPA repos for each entity
│       │   ├── dto/                  # RegisterRequest, LoginRequest, AuthResponse, ErrorResponse
│       │   ├── security/             # JwtUtil, CustomUserDetailsService, JwtAuthenticationFilter, SecurityConfig
│       │   ├── controller/           # AuthController, HealthController, + future domain controllers
│       │   ├── service/              # Business-logic services (future)
│       │   └── exception/            # GlobalExceptionHandler
│       └── resources/
│           └── application.properties
└── frontend/                         # React SPA (future)
    ├── package.json
    └── src/
```

## Roles & Access Control

| Role | Description | Route Prefix |
|------|-------------|-------------|
| `ADMIN` | Manages inspectors, logs reports, issues/revokes certs | `/api/admin/**` |
| `APPLICANT` | Registers instruments, submits verification requests | `/api/applicant/**` |
| `USER` | Public users who can view/download certificates | `/api/user/**` |

- **Public routes** (no auth): `/api/auth/**`, `/api/health`, `/api/public/verify/**`
- Admin self-registration blocked (403).
- Inspector is a managed entity (created by Admin), has **no login**.

## Entity Relationships

```
User (APPLICANT) ──1:N──> Instrument ──1:N──> VerificationRequest
User (ADMIN)     ──1:N──> InspectionReport (loggedByAdmin)
Inspector        ──1:N──> InspectionReport, VerificationRequest (assigned)
VerificationRequest ──1:1──> InspectionReport
VerificationRequest ──1:1──> Certificate
Certificate      ──> Instrument, User (issuedByAdmin)
AuditLog         ──> User (actor)
```

## Database Configuration

- **Local**: H2 file-persisted (`jdbc:h2:file:./data/instrumentdb;MODE=PostgreSQL`) — zero config, runs instantly.
- **Production**: Supabase PostgreSQL — switch via env vars `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DRIVER`.
- `spring.jpa.hibernate.ddl-auto=update` for automatic schema evolution.

## Security

- Stateless JWT authentication (JJWT 0.12.6 API).
- Passwords hashed with BCrypt.
- CORS allows `http://localhost:5173` + `${FRONTEND_URL}` with credentials.
- `Content-Disposition` header exposed for file downloads.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8080` | Server port |
| `DB_URL` | H2 file DB | JDBC connection URL |
| `DB_USERNAME` | `sa` | Database username |
| `DB_PASSWORD` | *(empty)* | Database password |
| `DB_DRIVER` | `org.h2.Driver` | JDBC driver class |
| `JWT_SECRET` | Base64-encoded dev key | HMAC-SHA256 signing key |
| `CERT_HASH_SECRET` | Dev salt | Certificate integrity hash salt |
| `FRONTEND_URL` | `http://localhost:5173` | Frontend origin for CORS |
