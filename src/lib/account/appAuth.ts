/**
 * Login against the OpenVals workspace's API. This app only needs to know who
 * the person is and a short-lived token for the Daily Papers API (papersApi).
 * The token stays in this file's memory: it is never stored, and is gone when
 * the page closes.
 *
 * With shared login on, people log in at the workspace, which sets its session
 * in HttpOnly cookies for the whole domain, so one login works here and there
 * (docs/papers-and-login-unified.md). With it off, the form here logs in to
 * this app only.
 *
 * Only this file knows the workspace's API. Its answers:
 *   POST /auth/login       { email, password } → { accessToken, refreshToken }
 *                          or { mfaRequired, mfaToken }
 *   POST /auth/mfa/verify  { mfaToken, code }  → { accessToken, refreshToken }
 *   GET  /auth/me          (Bearer or cookie)  → the user and their organization
 *   POST /auth/refresh     (cookie)            → new cookies
 *   POST /auth/logout      (cookie)            → clears the cookies
 *   GET  {APP_URL}/api/auth/token  (cookie)    → { accessToken }
 * each wrapped as { data, error: { message } }.
 */

import type { Profile } from "./accountStore";

/**
 * The domain the login cookies cover, e.g. "openvalidations.com"; empty while
 * shared login is off. Turn it on only once the backend sets those cookies,
 * or people are logged out on their next visit.
 */
const SHARED_DOMAIN = (process.env.NEXT_PUBLIC_SHARED_LOGIN_DOMAIN || "").trim().replace(/^\./, "").toLowerCase();

/** The workspace: where accounts live */
export const APP_URL = (process.env.NEXT_PUBLIC_OPENVALS_APP_URL || "https://prod.openvalidations.com").replace(/\/+$/, "");

export const SIGNUP_URL = `${APP_URL}/auth/signup`;

/** Opens the workspace; with shared login there is nothing to log in to again */
export const WORKSPACE_URL = SHARED_DOMAIN ? `${APP_URL}/dashboard` : `${APP_URL}/auth/login`;

/** Only on that domain: the browser won't send its cookies from localhost or a Vercel preview */
export function usesSharedLogin(): boolean {
  if (!SHARED_DOMAIN || typeof window === "undefined") return false;
  const host = window.location.hostname.toLowerCase();
  return host === SHARED_DOMAIN || host.endsWith(`.${SHARED_DOMAIN}`);
}

const API_URL = `${APP_URL}/api/v1`;
const TIMEOUT_MS = 20000;

/** The workspace's login, which comes back to this page afterwards */
export const loginUrl = (returnTo: string) => `${APP_URL}/auth/login?next=${encodeURIComponent(returnTo)}`;

let held: { email: string; token: string } | null = null;

const hold = (email: string, token: string) => {
  held = { email: email.toLowerCase(), token };
  return token;
};

export const clearAccessToken = () => {
  held = null;
};

/** This person's token, or null when they have to log in again */
export async function getAccessToken(email: string): Promise<string | null> {
  if (held?.email === email.toLowerCase()) return held.token;
  if (!usesSharedLogin()) return null;
  try {
    const res = await fetch(`${APP_URL}/api/auth/token`, {
      credentials: "include",
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const json: unknown = res.ok ? await res.json() : null;
    const data = isJson(json) && isJson(json.data) ? json.data : json;
    const token = isJson(data) ? str(data.accessToken) : "";
    return token ? hold(email, token) : null;
  } catch {
    return null;
  }
}

/** After the API refused the token it had */
export function renewAccessToken(email: string): Promise<string | null> {
  clearAccessToken();
  return getAccessToken(email);
}

export type LoginResult =
  | { kind: "ok"; profile: Profile }
  | { kind: "mfa"; mfaToken: string }
  | { kind: "error"; message: string };

type Json = Record<string, unknown>;

const isJson = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** An error whose message was written for the person */
class LoginError extends Error {}

type Init = { body?: Json; token?: string };

function request(path: string, init: Init): Promise<Response> {
  return fetch(`${API_URL}${path}`, {
    method: init.body ? "POST" : "GET",
    cache: "no-store",
    ...(usesSharedLogin() ? { credentials: "include" as const } : {}),
    headers: {
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
    },
    ...(init.body ? { body: JSON.stringify(init.body) } : {}),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

async function call(path: string, init: Init): Promise<Json> {
  let res: Response;
  try {
    res = await request(path, init);
  } catch {
    throw new LoginError("OpenVals couldn’t be reached. Please try again.");
  }
  const json: unknown = await res.json().catch(() => null);
  const error = isJson(json) && isJson(json.error) ? str(json.error.message) : "";
  if (res.status === 429) throw new LoginError("Too many attempts. Please try again in a minute.");
  if (!res.ok) throw new LoginError((res.status < 500 && error) || "Login failed. Please try again.");
  const data = isJson(json) ? json.data : null;
  if (!isJson(data)) throw new LoginError("Login failed. Please try again.");
  return data;
}

/** The first non-empty text among some fields, reading { name } objects and lists too */
function pick(source: Json, ...keys: string[]): string {
  for (const key of keys) {
    const raw = source[key];
    const v = Array.isArray(raw) ? raw[0] : raw;
    const found = str(v) || (isJson(v) ? str(v.displayName) || str(v.name) : "");
    if (found) return found;
  }
  return "";
}

/** /auth/me → profile. Missing parts stay empty; the subscribe form asks for them once */
export function toProfile(me: Json, loginEmail: string): Profile {
  const user = isJson(me.user) ? { ...me, ...me.user } : me;
  const fullName = [pick(user, "firstName"), pick(user, "lastName")].filter(Boolean).join(" ");
  return {
    email: pick(user, "email") || loginEmail,
    name: pick(user, "displayName", "fullName", "name") || fullName,
    company: pick(user, "organization", "organizationName", "org", "orgName", "company", "companyName", "tenant"),
    role: pick(user, "jobTitle", "title", "role", "roles"),
  };
}

async function finish(data: Json, email: string): Promise<LoginResult> {
  const token = str(data.accessToken);
  // With shared login the cookies are enough, so the API may leave the token out
  if (!token && !usesSharedLogin()) throw new LoginError("Login failed. Please try again.");
  const profile = toProfile(await call("/auth/me", token ? { token } : {}), email);
  if (token) hold(profile.email, token);
  return { kind: "ok", profile };
}

async function attempt(run: () => Promise<LoginResult>): Promise<LoginResult> {
  try {
    return await run();
  } catch (e) {
    return { kind: "error", message: e instanceof LoginError ? e.message : "Login failed. Please try again." };
  }
}

export const logIn = (email: string, password: string) =>
  attempt(async () => {
    const data = await call("/auth/login", { body: { email, password } });
    const mfaToken = str(data.mfaToken);
    return data.mfaRequired && mfaToken ? { kind: "mfa", mfaToken } : finish(data, email);
  });

export const verifyCode = (mfaToken: string, code: string, email: string) =>
  attempt(async () => finish(await call("/auth/mfa/verify", { body: { mfaToken, code } }), email));

export type SharedSession = { kind: "in"; profile: Profile } | { kind: "out" } | { kind: "unknown" };

/** Who the shared cookies say is logged in; "unknown" when the API can't be asked */
export async function readSharedSession(): Promise<SharedSession> {
  try {
    let res = await request("/auth/me", {});
    // The short-lived cookie may have run out while the long-lived one still works
    if (res.status === 401) {
      const renewed = await request("/auth/refresh", { body: {} });
      if (renewed.ok) res = await request("/auth/me", {});
      else if (renewed.status >= 500 || renewed.status === 429) return { kind: "unknown" };
    }
    if (res.status === 401) return { kind: "out" };
    const json: unknown = res.ok ? await res.json() : null;
    const profile = isJson(json) && isJson(json.data) ? toProfile(json.data, "") : null;
    return profile?.email ? { kind: "in", profile } : { kind: "unknown" };
  } catch {
    return { kind: "unknown" };
  }
}

/** Ends the shared login everywhere. False if it is still running */
export async function endSharedSession(): Promise<boolean> {
  try {
    const res = await request("/auth/logout", { body: {} });
    return res.ok || res.status === 401;
  } catch {
    return false;
  }
}
