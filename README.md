# Inventory Management System — Backend

A feature-based REST API built with **Node.js, Express.js, MongoDB, and Mongoose**.

This project is a role-based Inventory Management System designed to manage users, products, categories, stock movements, suppliers, purchase orders, customers, and inventory reports.

## Features

### Authentication & Security
- User registration and login
- Password hashing using bcrypt
- JWT access tokens
- Refresh token rotation
- Multi-device session management
- Logout and session revocation
- Change password
- Forgot/reset password
- Login rate limiting
- Protected routes using Bearer tokens
- Centralized error handling

### Role-Based Access Control (RBAC)
Four user roles:
- **Admin:** Full administrative access.
- **Manager:** Operational management access.
- **Staff:** Inventory operations.
- **Viewer:** Read-only access to permitted resources.

### User Management
- Create staff accounts
- View all users
- View user details
- Update user roles
- Prevent unauthorized role assignments

### Product Management
- Create products
- View all products
- View product details
- SKU management
- Product-category relationship
- Purchase and selling prices
- Active/inactive product status

### Category Management
- Create categories
- View all categories
- View category details
- Duplicate category prevention

### Inventory Management
- Stock IN operations
- Stock OUT operations
- Stock balance calculation
- Inventory movement history
- Insufficient stock validation
- Positive whole-number quantity validation
- Inactive product validation

### Reports
- Stock report
- Inventory movement report
- Low-stock report
- Category-wise report
- Configurable low-stock threshold

### Supplier Management
- Create suppliers
- View suppliers
- View supplier details
- Update supplier information
- Deactivate suppliers
- Duplicate supplier prevention

### Purchase Order Management
- Create purchase orders
- View all purchase orders
- View purchase order details
- Update purchase order status
- Receive ordered products
- Partial and complete receiving
- Automatic inventory IN entries when items are received
- Transaction-based receiving workflow
- Prevent receiving quantities beyond the ordered amount

### Customer Management
- Create customers
- View all customers
- View customer details
- Duplicate email prevention
- Customer active/inactive status

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- express-rate-limit
- dotenv
- Postman

## Project Structure

```text
feature-based-auth-backend/
│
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
│   │   ├── users/
│   │   ├── products/
│   │   ├── categories/
│   │   ├── inventory/
│   │   ├── reports/
│   │   ├── suppliers/
│   │   ├── purchaseOrders/
│   │   └── customers/
│   │
│   ├── app.js
│   └── server.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

Each feature module follows a modular structure:

```text
module/
├── module.model.js
├── module.service.js
├── module.controller.js
└── module.routes.js
```

## Installation and Setup

### 1. Requirements

- Node.js
- MongoDB Atlas or local MongoDB
- Postman
- Git

### 2. Clone the Repository

```bash
git clone https://github.com/muzamil-alee/feature-based-auth-backend.git
```

```bash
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

Example configuration:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_access_token_secret
JWT_EXPIRES_IN=15m

REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRES_IN=7d
```

Use your own secure values. Never commit your `.env` file.

### 5. Start the Server

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

Base URL:

```text
http://localhost:3000
```

## API Reference

All API endpoints use the `/api` prefix.

### Authentication — `/api/auth`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/register` | Register user |
| POST | `/login` | Login |
| GET | `/profile` | Get profile |
| POST | `/logout` | Logout |
| PATCH | `/change-password` | Change password |
| POST | `/forgot-password` | Request password reset |
| POST | `/reset-password/:token` | Reset password |
| POST | `/refresh-token` | Refresh tokens |
| GET | `/sessions` | Get active sessions |
| DELETE | `/sessions/:sessionId` | Revoke session |

### Users — `/api/users`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/` | Create staff |
| GET | `/` | Get all users |
| GET | `/:id` | Get user by ID |
| PATCH | `/:id/role` | Update user role |

### Products — `/api/products`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/` | Create product |
| GET | `/` | Get all products |
| GET | `/:id` | Get product by ID |

### Categories — `/api/categories`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/` | Create category |
| GET | `/` | Get all categories |
| GET | `/:id` | Get category by ID |

### Inventory — `/api/inventory`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/in` | Add stock |
| POST | `/out` | Remove stock |
| GET | `/balance` | Get stock balance |
| GET | `/history` | Get stock movement history |

### Reports — `/api/reports`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/stock` | Stock report |
| GET | `/movements` | Inventory movement report |
| GET | `/low-stock` | Low-stock report |
| GET | `/categories` | Category-wise report |

### Suppliers — `/api/suppliers`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/` | Create supplier |
| GET | `/` | Get all suppliers |
| GET | `/:id` | Get supplier by ID |
| PATCH | `/:id` | Update supplier |
| PATCH | `/:id/deactivate` | Deactivate supplier |

### Purchase Orders — `/api/purchase-orders`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/` | Create purchase order |
| GET | `/` | Get all purchase orders |
| GET | `/:id` | Get purchase order by ID |
| PATCH | `/:id/status` | Update purchase order status |
| PATCH | `/:id/receive` | Receive purchase order items |

### Customers — `/api/customers`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/` | Create customer |
| GET | `/` | Get all customers |
| GET | `/:id` | Get customer by ID |

## Role Permissions

| Module | Admin | Manager | Staff | Viewer |
|---|---|---|---|---|
| Users | Manage | View | No access | No access |
| Products | Manage | Manage | Read | Read |
| Categories | Manage | Manage | Read | Read |
| Inventory | Manage | Manage | IN/OUT | Read |
| Reports | Read | Read | No access | Read |
| Suppliers | Manage | Manage | No access | Read |
| Purchase Orders | Manage | Manage | No access | No access |
| Customers | Create/Read | Create/Read | No access | Read |

The Admin role has administrative permissions. Individual routes enforce their configured role restrictions.

## Authentication

Protected routes require an access token.

In Postman:

1. Open the Authorization tab.
2. Select Bearer Token.
3. Paste your access token.

Header format:

```text
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Do not use a refresh token as the Bearer token.

## Example Requests

### Create Customer

`POST /api/customers`

```json
{
  "name": "Ahmed Khan",
  "email": "ahmed@example.com",
  "phone": "+966501234567",
  "address": "Riyadh, Saudi Arabia"
}
```

### Create Product

`POST /api/products`

```json
{
  "name": "Black Riding Jacket",
  "sku": "JKT-BLK-001",
  "description": "Black riding jacket",
  "category": "CATEGORY_ID",
  "purchasePrice": 150,
  "sellingPrice": 220
}
```

### Add Stock

`POST /api/inventory/in`

```json
{
  "product": "PRODUCT_ID",
  "quantity": 100,
  "note": "Initial stock"
}
```

### Remove Stock

`POST /api/inventory/out`

```json
{
  "product": "PRODUCT_ID",
  "quantity": 10,
  "note": "Stock issued"
}
```

### Create Purchase Order

`POST /api/purchase-orders`

```json
{
  "supplier": "SUPPLIER_ID",
  "items": [
    {
      "product": "PRODUCT_ID",
      "quantity": 100,
      "unitPrice": 150
    }
  ],
  "expectedDeliveryDate": "2027-01-10",
  "notes": "Monthly stock order"
}
```

### Receive Purchase Order

`PATCH /api/purchase-orders/PO_ID/receive`

```json
{
  "items": [
    {
      "product": "PRODUCT_ID",
      "quantity": 40
    }
  ]
}
```

Purchase order receiving automatically creates inventory IN movements and updates the purchase order status.

## Postman Testing

The API has been tested for:

- Authentication and protected routes
- Role-based access control
- Product and category management
- Inventory IN/OUT operations
- Invalid stock quantities
- Insufficient stock validation
- Inventory reports
- Supplier management
- Purchase order creation and receiving
- Partial and complete purchase order receiving
- Prevention of over-receiving
- Customer creation and retrieval
- Duplicate customer email prevention
- Customer role permissions

## Security Notes

- Passwords are hashed before database storage.
- Refresh tokens are stored as SHA-256 hashes.
- Login attempts are rate-limited.
- Protected routes use JWT authentication.
- Role middleware restricts unauthorized access.
- Centralized error handling manages application errors.
- Environment variables must remain private.
- Use HTTPS and secure token storage in production.
- Password-reset email delivery is not yet implemented; the current development flow logs the reset token to the server console.

## Current Project Scope

Implemented modules:

1. Authentication
2. User Management
3. Products
4. Categories
5. Inventory
6. Reports
7. Suppliers
8. Purchase Orders
9. Customers

**Next planned module:** Sales Management, including customer sales, automatic stock deduction, and sales history.

## Author

**Muzamil Ali**

GitHub: [muzamil-alee](https://github.com/muzamil-alee)
