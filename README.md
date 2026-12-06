# Property Rental and Lease Administration System

Angular 17 + Spring Boot 3 (REST) + MySQL 8. Manages properties, rental units, tenants, leases and maintenance requests.

**Excluded by design (per brief):** online rent collection, legal document signing, tenant portal authentication/security.

## Project layout
| Folder | Contents |
|---|---|
| `backend/` | Spring Boot (controller → service → repository, Spring Data JPA) |
| `frontend/` | Angular app (components, Router, reactive forms, HttpClient services, Bootstrap) |
| `database/` | `schema.sql`, `sample-data.sql` |
| `postman/` | Postman collection with automated tests |

## Prerequisites
JDK 17+, Maven 3.9+, Node 18.19+/20+, MySQL 8, Angular CLI (`npm i -g @angular/cli@17`).

## Run it
1. **Database** – MySQL running locally. Tables are created automatically on first start (`ddl-auto=update`, database `rental_db` is created if missing). Optional: run `database/schema.sql` then `database/sample-data.sql` in MySQL Workbench for demo data.
2. **Backend**
   ```bash
   cd backend
   # Windows PowerShell: $env:DB_USER="root"; $env:DB_PASSWORD="your_password"
   export DB_USER=root DB_PASSWORD=your_password
   mvn spring-boot:run          # http://localhost:8080
   ```
3. **Frontend**
   ```bash
   cd frontend
   npm install
   npm start                    # http://localhost:4200
   ```
Passwords are read from environment variables, so nothing secret is committed.

## ER diagram
```mermaid
erDiagram
  PROPERTY ||--o{ RENTAL_UNIT : "has many"
  RENTAL_UNIT ||--o{ LEASE : "leased through"
  TENANT ||--o{ LEASE : "signs"
  RENTAL_UNIT ||--o{ MAINTENANCE_REQUEST : "has"
  TENANT ||--o{ MAINTENANCE_REQUEST : "reports"
  PROPERTY { bigint property_id PK  varchar property_code UK  varchar property_name  varchar property_type  varchar address  varchar city  varchar manager_name  bit active }
  RENTAL_UNIT { bigint unit_id PK  bigint property_id FK  varchar unit_number  int floor  int bedrooms  decimal monthly_rent  varchar unit_status }
  TENANT { bigint tenant_id PK  varchar tenant_code UK  varchar full_name  varchar phone  varchar email UK  varchar current_address }
  LEASE { bigint lease_id PK  varchar lease_number UK  bigint unit_id FK  bigint tenant_id FK  date start_date  date end_date  decimal monthly_rent  decimal deposit_amount  varchar lease_status }
  MAINTENANCE_REQUEST { bigint request_id PK  bigint unit_id FK  bigint tenant_id FK  date request_date  varchar issue_category  varchar description  varchar priority  varchar status  varchar resolution_notes }
```
All relationships are one-to-many and mandatory (every FK is NOT NULL). Unique: property_code, (property_id, unit_number), tenant_code, tenant email, lease_number.

## REST API summary
| Resource | Endpoints |
|---|---|
| Properties | `GET/POST /api/properties`, `GET/PUT/DELETE /api/properties/{id}` (`?q=` search) |
| Units | `GET/POST /api/units`, `GET/PUT/DELETE /api/units/{id}` (`?q=&status=&propertyId=`) |
| Tenants | `GET/POST /api/tenants`, `GET/PUT/DELETE /api/tenants/{id}` (`?q=`) |
| Leases | `GET/POST /api/leases`, `GET/PUT/DELETE /api/leases/{id}`, `GET /api/leases/expiring?days=30`, `POST /api/leases/{id}/renew` |
| Maintenance | `GET/POST /api/maintenance-requests`, `GET/PUT/DELETE /api/maintenance-requests/{id}` (`?q=&status=&priority=`) |
| Dashboard | `GET /api/dashboard?days=30` |

Status codes: 200, 201 (created), 400 (validation / bad transition, with `fieldErrors`), 404, 409 (business-rule conflict). Errors are JSON: `{timestamp, status, error, message, fieldErrors?}`.

## Business and deletion rules (documented as required)
- **No overlapping active leases** for a unit → `409`. End date must be after start date.
- **Unit status is derived**: `Occupied` while the unit has an Active lease, otherwise `Vacant`. Leases past their end date are auto-marked `Expired` and the unit is freed.
- **Property DELETE**: hard-deleted only if it has no units; otherwise it is **deactivated** (`active=false`). Inactive properties cannot get new units or leases.
- **Unit / Tenant DELETE**: blocked (`409`) when lease history (or maintenance requests) exist – no hard delete.
- **Lease DELETE** = **terminate** (status `Terminated`, unit freed). Leases can be renewed via `/renew`.
- **Maintenance**: starts `Open`; moves one step at a time `Open → Assigned → In Progress → Resolved`; resolution notes required to resolve; only `Open` requests can be deleted.

## Angular pages
Dashboard (occupied/vacant units, leases expiring in 30 days, vacant units, open requests) · Properties · Units · Tenants (+ detail with lease history) · Leases (list, create/edit, detail with renew/terminate) · Maintenance queue (advance status, edit, delete).
Reusable pieces: navbar, status badge, field-error, confirm dialog, toasts; one `ApiService` wraps all `HttpClient` calls; an HTTP interceptor handles the loading bar and backend errors.

## Testing
Import `postman/rental-system.postman_collection.json` and run the collection top to bottom (folders 1–4). Each request has an assertion on the status code (and unit status where relevant), covering: create property/units/tenant, lease → unit Occupied, overlapping lease rejected, invalid input rejected, maintenance create/resolve, expiry dashboard, delete/status rules.

| Test case | Steps / input | Expected result | Actual |
|---|---|---|---|
| Create/read | Add property, open list and search | Record persists and is displayed |Pass |
| Update | Edit a tenant phone, refresh | Updated value persists |Pass |
| Delete/status | Terminate a lease; delete a unit with history | Lease Terminated / delete rejected with message |Pass |
| Invalid input | Submit tenant form with bad email/phone | Field errors; no row saved |Pass |
| Business rule | Create overlapping lease for same unit | Rejected (409) toast |Pass |

## Screenshot checklist (PDF section 7)
1 project folders · 2 dashboard · 3 create form + saved row · 4 search + lease/tenant detail · 5 edit + persisted value · 6 terminate lease / deactivate property · 7 Postman GET/POST/PUT/DELETE · 8 MySQL Workbench tables, rows and FK relationships.
