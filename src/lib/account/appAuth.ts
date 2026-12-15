/**
 * Login against the OpenVals app's API (the same accounts as
 * prod.openvalidations.com). The website only needs to know who the person is,
 * so it logs in, reads their profile and drops the tokens: they are never
 * stored, and nobody is logged in to the app itself by this.
 *
 * Only this file knows the app's API. Its answers:
 *   POST /auth/login       { email, password } → { accessToken, refreshToken }
 *                          or { mfaRequired, mfaToken }
 *   POST /auth/mfa/verify  { mfaToken, code }  → { accessToken, refreshToken }
 *   GET  /auth/me          (Bearer)            → the user and their organization
 * each wrapped as { data, error: { message } }.
 */

import type { Profile } from "./accountStore";

export const APP_URL = (process.env.NEXT_PUBLIC_OPENVALS_APP_URL || "https://prod.openvalidations.com").replace(/\/+$/, "");

const API_URL = `${APP_URL}/api/v1`;
const TIMEOUT_MS = 20000;

export type LoginResult =
  | { kind: "ok"; profile: Profile }
  | { kind: "mfa"; mfaToken: string }
  | { kind: "error"; message: string };

type Json = Record<string, unknown>;

const isJson = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** An error whose message was written for the person */
class LoginError extends Error {}

async function call(path: string, init: { body?: Json; token?: string }): Promise<Json> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: init.body ? "POST" : "GET",
      headers: {
        Accept: "application/json",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
      },
      ...(init.body ? { body: JSON.stringify(init.body) } : {}),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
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
  if (!token) throw new LoginError("Login failed. Please try again.");
  return { kind: "ok", profile: toProfile(await call("/auth/me", { token }), email) };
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
