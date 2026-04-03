# User Register API (Next.js App Router)

This project now includes a production-style registration endpoint:

- **POST** `http://localhost:3000/api/v1/user/register`
- Input: `{ "fullname": string, "email": string }`
- Output: OTP token flow with Redis-backed temporary state.

## What this endpoint does

1. Validates request body using **Zod**.
2. Checks if user is already verified in MongoDB.
3. Generates OTP + unique token (UUID v4).
4. Stores `{fullname, email, otpHash}` in Redis by token key with TTL.
5. Sends OTP email.
6. Returns success response with token + expiration.

---

## Environment variables

Copy `.env.example` to `.env.local` and update values:

```bash
cp .env.example .env.local
```

Required variables:

- `MONGODB_URI` - MongoDB connection string
- `REDIS_URL` - Redis connection URL
- `SMTP_HOST` - SMTP host
- `SMTP_PORT` - SMTP port (usually 587 or 465)
- `SMTP_USER` - SMTP username
- `SMTP_PASS` - SMTP password
- `SMTP_FROM` - sender email address
- `OTP_TTL_SECONDS` - OTP expiration in seconds (default: 600)

---

## Installation

Install dependencies:

```bash
pnpm install
```

> If your environment blocks npm registry access, run this command in a network-enabled environment.

---

## Run local services

### Option A: Docker (recommended)

```bash
docker run -d --name local-mongo -p 27017:27017 mongo:7

docker run -d --name local-redis -p 6379:6379 redis:7
```

### Option B: Native installs

Install MongoDB + Redis on your machine and ensure they are running on configured ports.

---

## Run app

```bash
pnpm dev
```

Open: `http://localhost:3000`

---

## API test steps

### 1) Validation failure test

```bash
curl -i -X POST http://localhost:3000/api/v1/user/register \
  -H "Content-Type: application/json" \
  -d '{"fullname":"ab","email":"bad-email"}'
```

Expected: `400` with validation errors.

### 2) Success flow test

```bash
curl -i -X POST http://localhost:3000/api/v1/user/register \
  -H "Content-Type: application/json" \
  -d '{"fullname":"John Doe","email":"john@example.com"}'
```

Expected: `201` and JSON containing `token`.

### 3) Redis verification

Replace `<TOKEN>` with token from previous response.

```bash
redis-cli GET <TOKEN>
```

Expected value contains `fullname`, `email`, and hashed `otpHash`.

### 4) Already-registered test

Create a MongoDB user record with `isVerified: true` for same email, then call API again.

Expected: `409` with `User already registered`.

---

## Security notes

- OTP is stored **hashed** in Redis, not plaintext.
- Token is random UUID, scoped by TTL.
- Validation errors are returned in a structured format.


### 5) OTP verify (set verified session)

```bash
curl -i -X POST http://localhost:3000/api/v1/user/otp-verify \
  -H "Content-Type: application/json" \
  -d '{"token":"<TOKEN>","otp":"123456"}'
```

Expected:
- `400` if OTP is incorrect
- `404` if token expired/invalid
- `200` if OTP is correct, with same token returned and a 5-minute TTL window for password setup.
