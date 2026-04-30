# Authentication Service (S-01)

**org_id**: `95bd4e80-e002-4fe5-ab71-fa85aad9fec8`  
**project_id**: `2f4f7a99-7acb-4b12-9a3e-cca9177ad87b`  
**service_id**: `S-01`

A secure RESTful authentication service built with Node.js / Express, PostgreSQL, bcrypt, and JWT.

---

## Quick Start

```bash
# 1. Install dependencies
cd services/authentication-service
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your DB credentials and a strong JWT_SECRET

# 3. Run database migrations
npm run migrate

# 4. Start the server
npm start          # production
npm run dev        # development (nodemon)
```

---

## API

### `POST /authorize`

Authenticate a user and receive a JWT.

**Request**
```json
{
  "username": "alice",
  "password": "s3cr3t"
}
```

**Success – 200**
```json
{
  "token": "<signed JWT>"
}
```

**Failure – 400** (missing / invalid input)
```json
{ "error": "username is required." }
```

**Failure – 401** (wrong credentials)
```json
{ "error": "Invalid username or password. Please check your credentials and try again." }
```

---

### `GET /health`

Liveness probe.

```json
{ "status": "ok", "serviceId": "S-01" }
```

---

## Environment Variables

| Variable            | Default        | Description                              |
|---------------------|----------------|------------------------------------------|
| `PORT`              | `3000`         | HTTP port                                |
| `NODE_ENV`          | `development`  | `production` enables SSL on DB pool      |
| `ENFORCE_HTTPS`     | `false`        | Redirect HTTP → HTTPS when `true`        |
| `DB_HOST`           | `localhost`    | PostgreSQL host                          |
| `DB_PORT`           | `5432`         | PostgreSQL port                          |
| `DB_NAME`           | `auth_service` | Database name                            |
| `DB_USER`           | `postgres`     | Database user                            |
| `DB_PASSWORD`       | –              | Database password (**required**)         |
| `JWT_SECRET`        | –              | JWT signing secret (**required**, ≥32 chars) |
| `JWT_EXPIRES_IN`    | `1h`           | Token TTL (e.g. `1h`, `15m`, `7d`)      |
| `BCRYPT_SALT_ROUNDS`| `12`           | bcrypt cost factor                       |
| `LOG_LEVEL`         | `info`         | Winston log level                        |

---

## Project Structure

```
src/
├── index.js                  # Server entry point
├── app.js                    # Express app factory
├── logger.js                 # Winston logger
├── db/
│   ├── pool.js               # pg connection pool
│   ├── migrate.js            # Schema migration script
│   ├── userRepository.js     # User CRUD queries
│   └── auditRepository.js    # Auth event audit log
├── middleware/
│   ├── httpsEnforce.js       # HTTP → HTTPS redirect
│   ├── requestLogger.js      # Per-request logging
│   └── errorHandler.js       # Centralised error handler
├── routes/
│   └── authorize.js          # POST /authorize
└── utils/
    ├── password.js           # bcrypt hash / verify
    └── token.js              # JWT generate / verify
```

---

## Testing

```bash
npm test
```

Tests use Jest + Supertest with mocked DB and crypto layers (no live DB needed).

---

## Security Notes

- Passwords are **never** stored in plain text – bcrypt with configurable salt rounds (default 12).
- JWT secrets must be set via `JWT_SECRET` env var; the app **refuses to start** without it.
- Generic error messages are returned on auth failure to prevent username enumeration.
- All authentication events (success and failure) are persisted to `auth_audit_logs`.
- HTTPS enforcement is configurable via `ENFORCE_HTTPS=true`.
