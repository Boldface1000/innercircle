// Server-only admin credentials and helpers. Never imported from client modules.
// Values read from environment with sensible defaults so dev works out-of-the-box.
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "us.gdp.official@gmail.com";
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "781227";
export const ADMIN_SESSION_TOKEN =
  process.env.ADMIN_SESSION_TOKEN || "ic_admin_session_v1_paige_circle";

export function assertAdminToken(token: string | undefined | null) {
  if (!token || token !== ADMIN_SESSION_TOKEN) {
    throw new Error("Unauthorized");
  }
}

export function isAdminToken(token: string | undefined | null): boolean {
  return !!token && token === ADMIN_SESSION_TOKEN;
}