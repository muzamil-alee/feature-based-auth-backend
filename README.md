# Feature-Based Auth Backend

Node.js + Express + MongoDB (Mongoose) authentication starter.

## Setup

1. Install Node.js and make sure MongoDB is running (locally or through MongoDB Atlas).
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`.
4. Set `MONGO_URI` and replace `JWT_SECRET` with a long random secret.
5. Start the development server:

   ```bash
   npm run dev
   ```

Server: `http://localhost:3000`

## API endpoints

### Register
`POST /api/auth/register`

```json
{
  "name": "Muzamil",
  "email": "muzamil@example.com",
  "password": "12345678"
}
```

### Login
`POST /api/auth/login`

```json
{
  "email": "muzamil@example.com",
  "password": "12345678"
}
```

The response contains a JWT token.

### Profile (protected)
`GET /api/auth/profile`

Header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## Folder structure

- `config/`: database configuration
- `modules/auth/`: authentication model, routes, controller and service
- `middlewares/`: authentication and error-handling middleware

Logout is currently handled by deleting the JWT from the client. For server-side token revocation, add refresh tokens or a token denylist.
