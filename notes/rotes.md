# API Routes Reference

Base path used in this project: `/api/v1/user/register`

## 1) Register user (send OTP)
- **Route:** `POST /api/v1/user/register`
- **What it takes (JSON body):**
  - `fullname` (string, minimum 3 characters)
  - `email` (valid email string)

### Success response
- **Status:** `201`
- **Body:**
```json
{
  "success": true,
  "message": "OTP sent successfully",
  "data": {
    "token": "<uuid>",
    "expiresInSeconds": 600
  }
}
```

### Error responses
- **Status:** `400` (validation failed)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "fullname", "message": "fullname must be at least 3 characters" }
  ]
}
```
- **Status:** `409` (user already exists)
```json
{
  "success": false,
  "message": "User already registered"
}
```
- **Status:** `500` (server-side failure)
```json
{
  "success": false,
  "message": "Internal server error",
  "error": "<error message>"
}
```

---

## 2) Verify registration OTP
- **Route:** `POST /api/v1/user/register/otp-verify`
- **What it takes (JSON body):**
  - `token` (string, required)
  - `otp` (string, exactly 6 digits)

### Success response
- **Status:** `200`
- **Body:**
```json
{
  "success": true,
  "message": "OTP verified successfully",
  "data": {
    "token": "<uuid>",
    "expiresInSeconds": 300
  }
}
```

### Error responses
- **Status:** `400` (validation failed or incorrect OTP)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "otp", "message": "otp must be a 6-digit number" }
  ]
}
```
_or_
```json
{
  "success": false,
  "message": "OTP is incorrect"
}
```
- **Status:** `404` (token missing/expired)
```json
{
  "success": false,
  "message": "Token is invalid or expired"
}
```
- **Status:** `500` (server-side failure)
```json
{
  "success": false,
  "message": "Internal server error",
  "error": "<error message>"
}
```

---

## 3) Create password and complete registration
- **Route:** `POST /api/v1/user/register/create-password`
- **What it takes (JSON body):**
  - `token` (string, required)
  - `password` (string, minimum 8 characters)
  - `confirmPassword` (string, minimum 8 characters, must match `password`)

### Success response
- **Status:** `201`
- **Body:**
```json
{
  "success": true,
  "message": "User registered successfully"
}
```

### Error responses
- **Status:** `400` (validation failed or OTP not verified)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "confirmPassword", "message": "password and confirmPassword must match" }
  ]
}
```
_or_
```json
{
  "success": false,
  "message": "OTP is not verified"
}
```
- **Status:** `404` (token missing/expired)
```json
{
  "success": false,
  "message": "Token is invalid or expired"
}
```
- **Status:** `500` (server-side failure)
```json
{
  "success": false,
  "message": "Internal server error",
  "error": "<error message>"
}
```
