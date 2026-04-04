import crypto from "crypto";

function base64UrlEncode(value) {
  return Buffer.from(value)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function getUnixTime() {
  return Math.floor(Date.now() / 1000);
}

function parseExpiryToSeconds(value) {
  if (typeof value === "number") {
    return value;
  }

  const rawValue = String(value).trim();

  if (/^\d+$/.test(rawValue)) {
    return Number(rawValue);
  }

  const match = rawValue.match(/^(\d+)([smhd])$/i);

  if (!match) {
    throw new Error("Invalid JWT expiry format. Use e.g. 15m, 7d, 3600");
  }

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();

  const multipliers = {
    s: 1,
    m: 60,
    h: 60 * 60,
    d: 60 * 60 * 24,
  };

  return amount * multipliers[unit];
}

export function signJwt({ payload, secret, expiresIn }) {
  const now = getUnixTime();
  const exp = now + parseExpiryToSeconds(expiresIn);

  const header = {
    alg: "HS256",
    typ: "JWT",
  };

  const body = {
    ...payload,
    iat: now,
    exp,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(body));
  const data = `${encodedHeader}.${encodedPayload}`;

  const signature = crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  return {
    token: `${data}.${signature}`,
    exp,
  };
}


function base64UrlDecode(value) {
  const normalizedValue = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalizedValue + "=".repeat((4 - (normalizedValue.length % 4)) % 4);
  return Buffer.from(padded, "base64").toString("utf8");
}

export function verifyJwt({ token, secret }) {
  const parts = String(token ?? "").split(".");

  if (parts.length !== 3) {
    throw new Error("Invalid token format");
  }

  const [encodedHeader, encodedPayload, providedSignature] = parts;
  const data = `${encodedHeader}.${encodedPayload}`;

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const isSignatureValid = crypto.timingSafeEqual(
    Buffer.from(providedSignature),
    Buffer.from(expectedSignature)
  );

  if (!isSignatureValid) {
    throw new Error("Invalid token signature");
  }

  const payload = JSON.parse(base64UrlDecode(encodedPayload));

  if (typeof payload.exp !== "number" || payload.exp < getUnixTime()) {
    throw new Error("Token expired");
  }

  return payload;
}
