import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "portfolio_admin_session";
const SECRET =
  process.env.ADMIN_SESSION_SECRET || "local-portfolio-admin-secret-key-2026";
const PASSCODE = process.env.ADMIN_PASSWORD || "suman123";

function signToken(payload: string): string {
  const sig = crypto
    .createHmac("sha256", SECRET)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

function verifyToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac("sha256", SECRET)
    .update(payload)
    .digest("hex");
  if (sig.length !== expected.length) return false;
  const valid = crypto.timingSafeEqual(
    Buffer.from(sig, "utf-8"),
    Buffer.from(expected, "utf-8")
  );
  if (!valid) return false;
  const expiry = Number(payload);
  return Number.isFinite(expiry) && expiry > Date.now();
}

export function checkPasscode(input: string): boolean {
  const a = Buffer.from(input, "utf-8");
  const b = Buffer.from(PASSCODE, "utf-8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function createAdminSession(): Promise<void> {
  const expiry = String(Date.now() + 1000 * 60 * 60 * 24 * 7); // 7 days
  const token = signToken(expiry);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAdminSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  return verifyToken(token);
}
