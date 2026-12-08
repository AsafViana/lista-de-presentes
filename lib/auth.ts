import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE_NAME = "admin_session";
const MAX_AGE = 60 * 60 * 24 * 30;

function sha(s: string) {
  return createHmac("sha256", "lista-de-presentes").update(s).digest();
}

function safeEqual(a: string, b: string) {
  // Compara digests de tamanho fixo em tempo constante.
  return timingSafeEqual(sha(a), sha(b));
}

/** Token de sessão derivado da senha (HMAC); nunca contém a senha. */
function token(password: string) {
  return createHmac("sha256", password).update("admin-session-v1").digest("hex");
}

export function checkPassword(input: string): boolean {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  return safeEqual(input, pw);
}

export async function hasSession(): Promise<boolean> {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  const value = (await cookies()).get(COOKIE_NAME)?.value;
  if (!value) return false;
  return safeEqual(value, token(pw));
}

export async function createSession() {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return;
  (await cookies()).set(COOKIE_NAME, token(pw), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE,
    path: "/",
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE_NAME);
}
