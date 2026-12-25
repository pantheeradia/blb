import crypto from "crypto";

function getTrackingSecret(): string {
  // Prefer a dedicated secret; fall back to existing server secrets so the
  // feature works without any new env vars. Set ORDER_TRACKING_SECRET in
  // production if you want tracking links to survive other secret rotations.
  return (
    process.env.ORDER_TRACKING_SECRET ||
    process.env.ADMIN_PASSWORD ||
    process.env.RAZORPAY_KEY_SECRET ||
    process.env.SMTP_PASS ||
    "beanleafbrew-order-tracking-dev-secret"
  );
}

function signOrderId(orderId: string): string {
  return crypto
    .createHmac("sha256", getTrackingSecret())
    .update(`order-track:${orderId}`)
    .digest("hex");
}

/**
 * Builds an opaque, tamper-proof token for a public order tracking link.
 * Format: base64url(orderId).hmac-sha256-hex
 */
export function createOrderTrackingToken(orderId: string): string {
  const encoded = Buffer.from(orderId, "utf8").toString("base64url");
  return `${encoded}.${signOrderId(orderId)}`;
}

/**
 * Verifies a tracking token and returns the order id, or null if invalid.
 */
export function verifyOrderTrackingToken(token: string): string | null {
  if (!token || !token.includes(".")) return null;

  const dot = token.lastIndexOf(".");
  const encoded = token.slice(0, dot);
  const providedSig = token.slice(dot + 1);
  if (!encoded || !/^[0-9a-f]{64}$/.test(providedSig)) return null;

  let orderId: string;
  try {
    orderId = Buffer.from(encoded, "base64url").toString("utf8");
  } catch {
    return null;
  }
  if (!orderId) return null;

  const expectedSig = signOrderId(orderId);
  try {
    const matches = crypto.timingSafeEqual(
      Buffer.from(providedSig, "hex"),
      Buffer.from(expectedSig, "hex")
    );
    return matches ? orderId : null;
  } catch {
    return null;
  }
}

function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

/**
 * Resolves the public site origin for links inside emails.
 */
export function getAppBaseUrl(fallbackOrigin?: string): string {
  const explicit =
    process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (explicit?.trim()) return normalizeBaseUrl(explicit);

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  if (fallbackOrigin?.trim()) return normalizeBaseUrl(fallbackOrigin);

  return "http://localhost:3000";
}

export function buildOrderTrackingUrl(
  orderId: string,
  fallbackOrigin?: string
): string {
  const baseUrl = getAppBaseUrl(fallbackOrigin);
  return `${baseUrl}/track/${createOrderTrackingToken(orderId)}`;
}
