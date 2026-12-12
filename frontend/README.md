# Fatra bank Product Manager Frontend

Angular 21 standalone frontend for the bank administration application.

## Run locally

```bash
npm install
npm start
```

The development server runs on `http://localhost:4200` and proxies `/api` to the Spring Boot backend at `http://localhost:8080`.

## Implemented areas

- Responsive enterprise layout with lazy-loaded routes and mobile sidebar
- Dashboard metrics and recent records from the Customer and Product APIs
- Customer search, Active/Inactive filtering, pagination, create, detail, update and delete
- Active/Inactive customer selection in create and edit forms
- Product catalogue CRUD, type/status filters and activation lifecycle
- Icon-based table actions with tooltips and accessible labels
- Customer-to-product assignments using active products only
- Accessible loading, empty, validation, API error, success and confirmation states
- Typed `HttpClient` service and functional request interceptor
- Persistent light/dark theme selection, including dark sidebar and header styling
- English/Slovak localization switcher with persisted language preference
- Fatra bank branding throughout the shell and page titles
- Administrator login with server-side session restoration
- Functional authorization guard and protected lazy-loaded application routes
- HttpOnly Secure session cookie and CSRF-protected mutating requests

User-facing application text is stored in typed translation dictionaries under `src/app/core/i18n/`. The header language selector updates navigation, pages, forms, table controls, statuses, dates and browser titles without reloading.

## API integration

The development proxy forwards `/api` requests to `http://localhost:8080`.

## Authentication

The demo account is `admin` / `admin`.

The Angular application does not store an access token in `localStorage` or `sessionStorage`. The backend owns the authenticated session and returns an opaque `FATRA_SESSION` cookie marked `HttpOnly`, `Secure` and `SameSite=Strict`. The frontend sends API requests with credentials, restores the current user from `/api/auth/me`, and redirects an unauthenticated or expired session to `/login`.

Before login, the frontend requests `/api/auth/csrf`; Angular reads the readable XSRF cookie and sends its value in the `X-XSRF-TOKEN` header for state-changing requests.

### Customers

- `GET /api/customers`
- `GET /api/customers/{id}`
- `POST /api/customers`
- `PUT /api/customers/{id}`
- `DELETE /api/customers/{id}`

Customer create and update requests accept `status`, personal fields and selected `productIds`. Responses include full assigned product summaries.

### Products

- `GET /api/products`
- `GET /api/products/{id}`
- `POST /api/products`
- `PUT /api/products/{id}`
- `PATCH /api/products/{id}/status`
- `DELETE /api/products/{id}`

Supported product types are Savings, Insurance, Current Account, Loan, Mortgage, Credit Card and Investment.

## Verification

```bash
npm test -- --watch=false
npm run build
```
