import { createHmac, timingSafeEqual } from "crypto";

function expectedCookieValue(): string {
  const secret = process.env.ADMIN_SECRET;
  const password = process.env.ADMIN_PASSWORD;
  if (!secret || !password) return "";
  return createHmac("sha256", secret).update(password).digest("hex");
}

export function isAdminConfigured(): boolean {
  return Boolean(expectedCookieValue());
}

export function verifyAdminCookie(cookieValue: string | undefined): boolean {
  const expected = expectedCookieValue();
  if (!expected || !cookieValue) return false;
  try {
    const a = Buffer.from(cookieValue, "utf8");
    const b = Buffer.from(expected, "utf8");
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function createAdminCookieValue(): string {
  const v = expectedCookieValue();
  if (!v) throw new Error("Admin not configured");
  return v;
}
