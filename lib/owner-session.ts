const COOKIE_NAME = "sembakosmart_owner_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 90; // 90 days persistent login (stays logged in after closing app)

export interface OwnerSessionPayload {
  userId: string;
  username: string;
  role: "ADMIN" | "KASIR";
  exp: number;
}

function getSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.CLERK_SECRET_KEY ||
    "sembakosmart_fallback_session_secret_2026"
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (input.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function hmacSign(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return toBase64Url(new Uint8Array(sig));
}

export async function createOwnerSessionToken(params: {
  userId: string;
  username: string;
  role: "ADMIN" | "KASIR";
}): Promise<string> {
  const payload: OwnerSessionPayload = {
    ...params,
    exp: Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS,
  };
  const encoded = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const signature = await hmacSign(encoded);
  return `${encoded}.${signature}`;
}

export async function verifyOwnerSessionToken(
  token: string | undefined | null
): Promise<OwnerSessionPayload | null> {
  if (!token || !token.includes(".")) return null;
  const [encoded, providedSig] = token.split(".");
  if (!encoded || !providedSig) return null;

  try {
    const expectedSig = await hmacSign(encoded);
    if (expectedSig !== providedSig) return null;

    const jsonStr = new TextDecoder().decode(fromBase64Url(encoded));
    const parsed = JSON.parse(jsonStr) as OwnerSessionPayload;
    if (!parsed.userId || !parsed.exp) return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export { COOKIE_NAME as OWNER_SESSION_COOKIE, MAX_AGE_SECONDS as OWNER_SESSION_MAX_AGE };
