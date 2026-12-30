# Feature-Based Inventory Management Backend

A feature-based REST API built with **Node.js, Express.js, MongoDB, and Mongoose**.

This project started as an authentication backend and is being extended into an inventory management system with secure authentication, role-based access control (RBAC), user management, product management, and category management.

## Features

### Authentication & Security
- User registration and login
- Password hashing using `bcryptjs`
- JWT access tokens (default expiry: 15 minutes)
- Refresh tokens (default expiry: 7 days)
- Refresh token rotation
- Refresh tokens stored as SHA-256 hashes
- Multi-device login and session management
- Logout from a specific device
- Change password
- Forgot and reset password functionality
- Login rate limiting (5 requests per 15 minutes)
- Protected routes using Bearer token authentication
- Centralized error handling

### Role-Based Access Control (RBAC)
Four user roles are supported:

| Role | Permissions |
|---|---|
| Admin | Full administrative access |
| Manager | Manage users (read), products and categories |
| Staff | Read products and categories |
| Viewer | Read-only access to products and categories |

- Authentication and authorization middleware
- Role-based route protection
- Admin-only staff management
- Prevention of unauthorized role assignment
- Users cannot change their own role through the role-management API
- Public registration does not allow users to choose their own role

### User Management
- Create staff accounts
- Retrieve all staff members
- Retrieve a specific user
- Update user roles
- Prevent unauthorized admin role assignment

### Product Management
- Create products
- Retrieve all products
- Retrieve a single product
- Unique SKU validation
- Product name, description and pricing
- Category relationship using MongoDB references
- Product active/inactive status
- Category population using Mongoose

### Category Management
- Create product categories
- Retrieve all categories
- Retrieve a single category
- Duplicate category validation
- Category active/inactive status

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (`jsonwebtoken`)
- `bcryptjs`
- `express-rate-limit`
- `dotenv`
- Git & GitHub
- Thunder Client / Postman for API testing

## Project Structure

```text
feature-based-auth-backend/
├── src/
│   ├── config/
│   │   └── db.js
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   └── role.middleware.js
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.model.js
│   │   │   ├── auth.controller.js
│   │   │   ├── auth.routes.js
│   │   │   └── auth.service.js
│   │   │
│   │   ├── users/
│   │   │   ├── users.model.js
│   │   │   ├── users.controller.js
│   │   │   ├── users.routes.js
│   │   │   └── users.service.js
│   │   │
│   │   ├── products/
│   │   │   ├── products.model.js
│   │   │   ├── products.controller.js
│   │   │   ├── products.routes.js
│   │   │   └── products.service.js
│   │   │
│   │   ├── categories/
│   │   │   ├── categories.model.js
│   │   │   ├── categories.controller.js
│   │   │   ├── categories.routes.js
│   │   │   └── categories.service.js
│   │   │
│   │   ├── inventory/
│   │   └── reports/
│   │
│   ├── app.js
│   └── server.js
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Installation and Setup

### 1. Requirements

- Node.js
- MongoDB Atlas or local MongoDB
- Git
- VS Code (recommended)

### 2. Clone the Repository

```bash
git clone https://github.com/muzamil-alee/feature-based-auth-backend.git

cd feature-based-auth-backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root using `.env.example`.

Windows:

```bash
copy .env.example .env
```

Configure your environment variables:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_access_token_secret
JWT_EXPIRES_IN=15m

REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRES_IN=7d
```

Use different strong secrets for access and refresh tokens.

**Never commit your `.env` file to GitHub.**

### 5. Start the Server

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

Default server URL:

```text
http://localhost:3000
```

## API Reference

All endpoints use the following base URL:

```text
http://localhost:3000/api
```

### Authentication APIs

Prefix: `/api/auth`

| Method | Endpoint | Authentication |
|---|---|---|
| POST | `/register` | Public |
| POST | `/login` | Public |
| GET | `/profile` | Access Token |
| POST | `/logout` | Access Token |
| PATCH | `/change-password` | Access Token |
| POST | `/forgot-password` | Public |
| POST | `/reset-password/:token` | Public |
| POST | `/refresh-token` | Refresh Token |
| GET | `/sessions` | Access Token |
| DELETE | `/sessions/:sessionId` | Access Token |

### User Management APIs

Prefix: `/api/users`

| Method | Endpoint | Allowed Roles |
|---|---|---|
| POST | `/` | Admin |
| GET | `/` | Admin, Manager |
| GET | `/:id` | Admin, Manager |
| PATCH | `/:id/role` | Admin |

### Product Management APIs

Prefix: `/api/products`

| Method | Endpoint | Allowed Roles |
|---|---|---|
| POST | `/` | Admin, Manager |
| GET | `/` | All Roles |
| GET | `/:id` | All Roles |

### Category Management APIs

Prefix: `/api/categories`

| Method | Endpoint | Allowed Roles |
|---|---|---|
| POST | `/` | Admin, Manager |
| GET | `/` | All Roles |
| GET | `/:id` | All Roles |

## Authentication

Protected endpoints require an access token.

In Thunder Client or Postman:

1. Select Authorization.
2. Choose Bearer Token.
3. Paste the access token received after login.

Example:

```text
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Do not use a refresh token as the Bearer token.

## RBAC Permission Matrix

| Feature | Admin | Manager | Staff | Viewer |
|---|---|---|---|---|
| Create Staff | Yes | No | No | No |
| View Staff | Yes | Yes | No | No |
| Update User Role | Yes | No | No | No |
| Create Product | Yes | Yes | No | No |
| View Products | Yes | Yes | Yes | Yes |
| Create Category | Yes | Yes | No | No |
| View Categories | Yes | Yes | Yes | Yes |

## Security Notes

- Passwords are hashed before being stored in MongoDB.
- Refresh tokens are stored as SHA-256 hashes.
- Access tokens are used to authenticate protected API requests.
- Refresh tokens are rotated after successful refresh requests.
- Role-based authorization prevents unauthorized access.
- Login requests are rate-limited.
- Environment variables and secrets must remain private.
- Use HTTPS and secure token storage in production.
- Password-reset email delivery is not implemented yet; the current development flow logs the reset token to the server console.

## Current Development Status

| Module | Status |
|---|---|
| Authentication | Implemented |
| JWT & Refresh Token Management | Implemented |
| Session Management | Implemented |
| Role-Based Access Control | Implemented |
| User Management | Implemented |
| Product Management | Basic Create & Read implemented |
| Category Management | Basic Create & Read implemented |
| Inventory Management | Planned |
| Reports | Planned |

## Future Improvements

- Inventory stock management
- Stock In and Stock Out operations
- Stock movement history
- Stock balance tracking
- Inventory reports
- Product and category update operations
- Product and category deactivation
- Email integration for password reset
- Input validation and improved API documentation

## API Testing

The APIs are tested using **Thunder Client** and **Postman**.

Testing includes:

- Authentication and authorization
- JWT access and refresh tokens
- Role-based access restrictions
- User management permissions
- Product CRUD foundation (Create & Read)
- Category CRUD foundation (Create & Read)
- Unauthorized access handling
- Duplicate SKU and category validation

---

**Developed as a feature-based backend project using Node.js, Express.js, and MongoDB.**