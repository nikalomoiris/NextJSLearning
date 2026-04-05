import { SESSION_MAX_AGE_SECONDS } from "@/lib/auth-shared";

export { SESSION_COOKIE_NAME, SESSION_MAX_AGE_SECONDS } from "@/lib/auth-shared";

type SessionPayload = {
  sub: string;
  iat: number;
  exp: number;
};

export type AuthUser = {
  username: string;
};

// 1) Every create/verify operation depends on the same secret key.
function getSigningSecret() {
  if (process.env.AUTH_DEMO_SECRET) {
    return process.env.AUTH_DEMO_SECRET;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_DEMO_SECRET is required in production.");
  }

  return "dev-only-secret-change-me";
}

// Helpers below convert between URL-safe base64 and raw bytes.
// We keep tokens URL-safe because they live in cookies.
function base64UrlToBytes(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function createSignature(value: string) {
  // 2) Sign payload bytes with HMAC so tampered tokens can be detected.
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(getSigningSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(value),
  );

  return bytesToBase64Url(new Uint8Array(signatureBuffer));
}

function safeCompare(a: string, b: string) {
  // Constant-time style comparison avoids leaking mismatch position via timing.
  if (a.length !== b.length) {
    return false;
  }

  let mismatch = 0;
  for (let index = 0; index < a.length; index += 1) {
    mismatch |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }

  return mismatch === 0;
}

export async function createSessionToken(username: string) {
  // 3) Login flow calls this to build "payload.signature".
  const issuedAt = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: username,
    iat: issuedAt,
    exp: issuedAt + SESSION_MAX_AGE_SECONDS,
  };

  const encodedPayload = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const signature = await createSignature(encodedPayload);

  return `${encodedPayload}.${signature}`;
}

export async function verifySessionToken(token: string | undefined): Promise<AuthUser | null> {
  // 4) Protected pages/routes call this on every request.
  //    Order: parse token -> verify signature -> check expiration -> return user.
  if (!token) {
    return null;
  }

  const [encodedPayload, signature] = token.split(".");

  if (!encodedPayload || !signature) {
    return null;
  }

  const expectedSignature = await createSignature(encodedPayload);
  if (!safeCompare(signature, expectedSignature)) {
    return null;
  }

  try {
    const payloadJson = new TextDecoder().decode(base64UrlToBytes(encodedPayload));
    const payload = JSON.parse(payloadJson) as SessionPayload;

    if (!payload.sub || typeof payload.exp !== "number") {
      return null;
    }

    const now = Math.floor(Date.now() / 1000);
    if (payload.exp < now) {
      return null;
    }

    return { username: payload.sub };
  } catch {
    return null;
  }
}
