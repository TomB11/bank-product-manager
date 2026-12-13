# Fatra bank – Product Manager

Full-stack internal banking administration application built with Angular 21, Spring Boot 4, Java 21 and Neon PostgreSQL.

## Features

- Responsive Fatra bank administration shell
- Persistent light and dark themes
- English and Slovak interface language switcher
- Customer CRUD and Active/Inactive status management
- Customer search, filtering and pagination
- Banking product CRUD and activation lifecycle
- Customer-to-product assignments
- Dashboard statistics derived from live backend APIs
- Backend validation and structured API errors
- Session-based administrator authentication with a functional Angular route guard
- HttpOnly, Secure server-side session cookie with CSRF protection

## Project structure

- `frontend/` – Angular standalone application
- `backend/` – Spring Boot REST API and Maven project
- `backend/src/main/java/` – backend application source
- `backend/src/test/java/` – backend service and contract tests

## Prerequisites

- Java 21
- Node.js and npm
- A PostgreSQL database URL

Configure the backend connection through `DATABASE_URL`, loaded from the `backend/.env.local` file:

```properties
DATABASE_URL=postgresql://...
```

The backend uses Hibernate schema updates and creates the `products` and `customer_products` relations when the application starts.

## Run

Start the backend:

```bash
cd backend
.\mvnw.cmd spring-boot:run
```

Start the frontend separately:

```bash
cd frontend
npm install
npm start
```

- Backend: `http://localhost:8080`
- Frontend: `http://localhost:4200`
- Angular development requests to `/api` are proxied to the backend.

## Sign in

The demo administrator account is:

```text
Username: admin
Password: admin
```

All customer and product APIs require an authenticated administrator session. The backend creates a 30-minute server-side session and sends only the opaque `FATRA_SESSION` identifier in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie. Frontend JavaScript never reads or stores the session token.

The frontend requests a CSRF token before login. Mutating API requests include the `X-XSRF-TOKEN` header while the secure session cookie is included automatically. Expired or invalid sessions are cleared by the Angular interceptor and redirect to `/login`.

These fixed in-memory demo credentials are intentionally suitable only for local demonstration. Production deployment should replace the in-memory user store with centrally managed identities, password policy, audit logging, rate limiting and HTTPS termination.

## Render backend deployment

Configure the Render Web Service with the **Docker** runtime and:

```text
Root Directory: backend
Dockerfile Path: ./Dockerfile
Build Command: (managed by Render)
Start Command: (managed by the Dockerfile)
Pre-Deploy Command: (empty)
```

Add `DATABASE_URL` as a Render environment variable. The value must be the
complete `postgresql://username:password@host/database` connection string.
The multi-stage Docker build uses Maven and Java 21 independently of Render's
native Node, Python or other runtime images.

## Main API routes

### Authentication

- `GET /api/auth/csrf`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`

### Customers

- `GET /api/customers`
- `GET /api/customers/{id}`
- `POST /api/customers`
- `PUT /api/customers/{id}`
- `DELETE /api/customers/{id}`

Customer requests support personal details, `ACTIVE`/`INACTIVE` status and assigned product IDs.

### Products

- `GET /api/products`
- `GET /api/products/{id}`
- `POST /api/products`
- `PUT /api/products/{id}`
- `PATCH /api/products/{id}/status`
- `DELETE /api/products/{id}`

Products assigned to customers cannot be deleted. Customer assignments accept active products only.

## Verification

Backend:

```bash
cd backend
.\mvnw.cmd test
```

Frontend:

```bash
cd frontend
npm test -- --watch=false
npm run build
```

## GitHub Pages deployment

GitHub Pages is configured to publish the repository root from the `main`
branch. The Angular browser output is therefore generated and copied into the
repository root by the `build:pages` command.

Build and refresh the deployable root files with:

```bash
cd frontend
npm ci
npm run build:pages
```

Commit the generated root `index.html`, `404.html`, `assets/` directory and
`.nojekyll` file together with source changes. JavaScript chunks remain required
for Angular lazy loading, but are grouped in `assets/`.

GitHub Pages hosts only the frontend. The Angular API requests still require a
separately deployed backend that accepts the Pages origin and uses secure
cross-origin session cookies.
