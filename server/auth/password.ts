import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const keyLength = 64;
const params = { N: 16384, r: 8, p: 1 };

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("base64");
  const hash = scryptSync(password, salt, keyLength, params).toString("base64");
  return `scrypt$${params.N}$${params.r}$${params.p}$${salt}$${hash}`;
}

export function verifyPassword(stored: string, password: string) {
  try {
    const [algorithm, n, r, p, salt, expected] = stored.split("$");
    if (algorithm !== "scrypt" || !salt || !expected) return false;
    const actual = scryptSync(password, salt, keyLength, { N: Number(n), r: Number(r), p: Number(p) });
    const expectedBuffer = Buffer.from(expected, "base64");
    return actual.length === expectedBuffer.length && timingSafeEqual(actual, expectedBuffer);
  } catch {
    return false;
  }
}
