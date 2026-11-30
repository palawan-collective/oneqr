import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "oneqr_desk";

function token(): string {
  const secret = process.env.DESK_SECRET || process.env.SESSION_SECRET || "oneqr-dev-secret";
  return createHmac("sha256", secret).update("oneqr-operator").digest("hex");
}

export function checkDeskPassword(password: string): boolean {
  const expected = process.env.DESK_PASSWORD || "oneqr2026";
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function setDeskSession() {
  const store = await cookies();
  store.set(COOKIE, token(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });
}

export async function isDesk(): Promise<boolean> {
  const store = await cookies();
  const given = Buffer.from(store.get(COOKIE)?.value || "");
  const expected = Buffer.from(token());
  return given.length === expected.length && timingSafeEqual(given, expected);
}
