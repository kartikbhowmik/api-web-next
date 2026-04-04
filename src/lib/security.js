import bcrypt from "bcryptjs";

export function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function hashOtp(otp) {
  return bcrypt.hash(otp, 10);
}

export async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export async function hashToken(token) {
  return bcrypt.hash(token, 12);
}

export async function verifyTokenHash(token, hash) {
  return bcrypt.compare(token, hash);
}
