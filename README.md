# Feature-Based Auth Backend

A feature-based REST API built with **Node.js, Express, and MongoDB (Mongoose)**. The project currently includes a complete authentication module with access tokens, refresh-token rotation, multi-device sessions, password management, and protected routes.

## Features

- User registration and login
- Password hashing with `bcryptjs`
- JWT access tokens (default expiry: 15 minutes)
- Refresh tokens (default expiry: 7 days)
- Refresh-token rotation on every successful refresh
- Refresh tokens stored as SHA-256 hashes in MongoDB
- Multi-device login with a maximum of 5 active sessions per user
- List active sessions and revoke a specific device session
- Logout from a specific device
- Change password and invalidate all refresh-token sessions
- Forgot/reset password flow with a 10-minute reset-token expiry
- Login rate limiting: 5 attempts per 15 minutes
- Protected routes using Bearer access tokens
- Centralized error-handling middleware

## Tech Stack

- Node.js
- Express 4
- MongoDB and Mongoose
- JSON Web Token (`jsonwebtoken`)
- `bcryptjs`
- `express-rate-limit`
- `dotenv`

## Project Structure

```text
feature-based-auth-backend/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   └── error.middleware.js
│   ├── modules/
│   │   └── auth/
│   │       ├── auth.model.js
│   │       ├── auth.controller.js
│   │       ├── auth.routes.js
│   │       └── auth.service.js
│   ├── app.js
│   └── server.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Installation and Setup

### 1. Requirements

- Install Node.js (LTS recommended).
- Create a MongoDB database locally or use MongoDB Atlas.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root by copying `.env.example`:

```bash
# Windows Command Prompt
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Add your own values to `.env`:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_long_random_access_token_secret
JWT_EXPIRES_IN=15m

REFRESH_TOKEN_SECRET=your_different_long_random_refresh_token_secret
REFRESH_TOKEN_EXPIRES_IN=7d
```

Use strong, different secrets for access and refresh tokens. Never commit or share `.env`.

### 4. Start the server

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

Default base URL:

```text
http://localhost:3000
```

## API Reference

All endpoints use the `/api/auth` prefix.

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| POST | `/register` | No | Create a user account |
| POST | `/login` | No | Log in and receive access/refresh tokens |
| GET | `/profile` | Access token | Get the logged-in user's profile |
| POST | `/logout` | Access token | Log out the session matching the supplied refresh token |
| PATCH | `/change-password` | Access token | Change password and invalidate all refresh sessions |
| POST | `/forgot-password` | No | Generate a password-reset token |
| POST | `/reset-password/:token` | No | Set a new password using a valid reset token |
| POST | `/refresh-token` | Refresh token in body | Rotate refresh token and issue a new access token |
| GET | `/sessions` | Access token | List the user's active device sessions |
| DELETE | `/sessions/:sessionId` | Access token | Revoke one specific device session |

### Authentication header

For protected endpoints, select **Authorization → Bearer Token** in Postman and provide the access token:

```text
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Do not use a refresh token as the Bearer token for protected routes.

## Request Examples

### Register

`POST /api/auth/register`

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "yourpassword123"
}
```

### Login

`POST /api/auth/login`

```json
{
  "email": "user@example.com",
  "password": "yourpassword123"
}
```

The response includes an access token, refresh token, and basic user information. The login endpoint is limited to 5 attempts per 15 minutes per IP address.

### Get profile

`GET /api/auth/profile`

Requires an access token in the Bearer Token authorization header.

### Logout from one device

`POST /api/auth/logout`

Requires an access token. Send the refresh token for the session to be logged out:

```json
{
  "refreshToken": "YOUR_REFRESH_TOKEN"
}
```

### Change password

`PATCH /api/auth/change-password`

Requires an access token:

```json
{
  "currentPassword": "yourcurrentpassword",
  "newPassword": "yournewpassword123"
}
```

Changing the password clears all refresh-token sessions for that user. Previously issued access tokens remain valid until they expire unless additional access-token revocation is implemented.

### Forgot password

`POST /api/auth/forgot-password`

```json
{
  "email": "user@example.com"
}
```

The current development implementation prints the raw reset token to the server console. It does **not** send an email yet. The reset token expires after 10 minutes.

### Reset password

`POST /api/auth/reset-password/RESET_TOKEN_FROM_SERVER_LOG`

```json
{
  "newPassword": "yournewpassword123"
}
```

A successful password reset clears all refresh-token sessions.

### Refresh access token

`POST /api/auth/refresh-token`

```json
{
  "refreshToken": "YOUR_CURRENT_REFRESH_TOKEN"
}
```

On success, the API returns a new access token and a new refresh token. The old refresh token is rotated and should no longer be reused. Store the newly returned refresh token securely.

### List active sessions

`GET /api/auth/sessions`

Requires an access token. The response contains session IDs, user-agent information, IP address, creation time, and last-used time. Token hashes are not returned.

### Revoke a specific session

`DELETE /api/auth/sessions/SESSION_ID`

Requires an access token. Replace `SESSION_ID` with a session ID returned by `GET /api/auth/sessions`. This invalidates that session's refresh token. Other device sessions remain active.

**Note:** Revoking a refresh-token session does not immediately invalidate an access token already issued to that device. Access tokens remain usable until their expiry (15 minutes by default).

## Postman Testing Flow

1. Register a user with `POST /api/auth/register`.
2. Log in twice using `POST /api/auth/login` and keep each response's access and refresh tokens separate (Device A and Device B).
3. Call `GET /api/auth/sessions` with either access token and note the two `sessionId` values.
4. Call `DELETE /api/auth/sessions/:sessionId` using one session ID.
5. Call `GET /api/auth/sessions` again and confirm the revoked session is no longer listed.
6. Try `POST /api/auth/refresh-token` with the revoked session's refresh token; it should fail with `401 Unauthorized`.
7. Try the other device's refresh token; it should still work and return rotated tokens.

For JSON requests in Postman, choose **Body → raw → JSON**. Use Bearer Token authorization only where the endpoint requires an access token.

## Security Notes

- Passwords are hashed before being stored in MongoDB.
- Refresh tokens are stored as SHA-256 hashes, not as raw token strings.
- Keep `.env` private and make sure it is excluded from Git.
- Never share passwords, database connection strings, JWT secrets, access tokens, or refresh tokens.
- Use HTTPS in production and store tokens securely on the client.
- The password-reset token is currently logged to the terminal for development; implement an email delivery provider before using this flow in production.
- Review proxy configuration before trusting forwarded IP headers in a production deployment.

## Current Scope

The authentication module is implemented. Email delivery for password reset, email verification, and other application modules are not included yet.
