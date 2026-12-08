# StaffOps API

Base URL: `http://localhost:8000/api`. All requests and responses are JSON (send `Accept: application/json`).
Authenticated endpoints need the header `Authorization: Bearer <token>`.

Errors: validation errors return `422` with `errors`; other errors return `{ "message": "..." }` with `401`, `403`, `404` or `409`.

Access: roles and their permissions are stored in the database. Restricted routes use `permission:<key>` (several keys mean "at least one") and return `403` `{ "message": ... }` when the user's role lacks the permission. System roles: `employee`, `hr_admin`, `super_admin`.

## Auth

### POST /login

Public. Limited to 10 requests per minute.

Body: `{ "email": "hr@staffops.test", "password": "password" }`

`200`:
```json
{
  "token": "1|abc...",
  "user": {
    "id": 2, "name": "HR Admin", "email": "hr@staffops.test", "is_active": true,
    "role": { "id": 2, "key": "hr_admin", "name": "HR Admin" },
    "permissions": ["companies.manage", "users.manage"]
  }
}
```
`422` for missing fields, wrong credentials, or an inactive account (same message for all credential failures).

### POST /logout

Needs a token. Revokes the token used for the request. `200` `{ "message": "Logged out." }`. `401` without a token.

### GET /me

Needs a token. `200` `{ "data": { "id", "name", "email", "is_active", "role": { "id", "key", "name" }, "permissions": ["..."] } }`. The frontend builds its menu and route guards from `permissions`. `401` without a token.

## Development accounts

`php artisan migrate:fresh --seed` seeds the roles and permissions and creates `superadmin@staffops.test` (user id 1), `hr@staffops.test` and `employee@staffops.test`, all with password `password`.
