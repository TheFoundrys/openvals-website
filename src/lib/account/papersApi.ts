/**
 * Daily Papers and author follows for someone who is logged in. The server
 * takes the email from their login, so nothing is typed in.
 *
 * Only this file knows this API (docs/papers-and-login-unified.md):
 *   GET    /subscription        → { subjects, topics, frequency } or null
 *   POST   /subscribe           { preferences }; also replaces earlier picks
 *   DELETE /subscribe
 *   GET    /follows             → [{ author }]
 *   PUT    /follow              { author }
 *   DELETE /follow?author=…
 * each wrapped as { data, error: { code, message } }.
 *
 * It is called at the Playground itself: the workspace's /api/playground proxy
 * redirects to its login page, which browsers block from another domain.
 */

import type { PaperPreferences, SubscribeResult } from "../blogSubscribe";
import { getAccessToken, renewAccessToken } from "./appAuth";

const API_URL = (
  process.env.NEXT_PUBLIC_PAPERS_API_URL || "https://playground.openvalidations.com/portal/v1/papers/me"
).replace(/\/+$/, "");
const TIMEOUT_MS = 20000;

/** "unavailable": not logged in to this API, or it can't be reached. The public form still works then */
type Answer = { kind: "ok"; data: unknown } | { kind: "refused"; message: string } | { kind: "unavailable" };

async function call(email: string, method: string, path: string, body?: object): Promise<Answer> {
  try {
    let token = await getAccessToken(email);
    if (!token) return { kind: "unavailable" };
    const send = () =>
      fetch(`${API_URL}${path}`, {
        method,
        cache: "no-store",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });

    let res = await send();
    if (res.status === 401) {
      token = await renewAccessToken(email);
      if (!token) return { kind: "unavailable" };
      res = await send();
    }
    const json = (await res.json()) as { data?: unknown; error?: { message?: string } | null };
    if (res.ok) return { kind: "ok", data: json.data ?? null };
    if (res.status === 429) return { kind: "refused", message: json.error?.message || "Too many attempts. Please try again in a minute." };
    // The API writes these messages for people
    if (res.status === 400 && json.error?.message) return { kind: "refused", message: json.error.message };
    return { kind: "unavailable" };
  } catch {
    return { kind: "unavailable" };
  }
}

/** null: use the public form instead */
async function change(fallbackMessage: string, ...args: Parameters<typeof call>): Promise<SubscribeResult | null> {
  const answer = await call(...args);
  if (answer.kind === "unavailable") return null;
  if (answer.kind === "refused") return { ok: false, message: answer.message };
  const message = (answer.data as { message?: unknown } | null)?.message;
  return { ok: true, message: typeof message === "string" && message ? message : fallbackMessage };
}

const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** The saved picks; null when not subscribed, undefined when the API can't be asked */
export async function readPreferences(email: string): Promise<PaperPreferences | null | undefined> {
  const answer = await call(email, "GET", "/subscription");
  if (answer.kind !== "ok") return undefined;
  if (!answer.data) return null;
  const { subjects, topics, frequency } = answer.data as Record<string, unknown>;
  return { subjects: strings(subjects), topics: strings(topics), frequency: frequency === "weekly" ? "weekly" : "daily" };
}

/** Names of the authors followed; undefined when the API can't be asked */
export async function readFollows(email: string): Promise<string[] | undefined> {
  const answer = await call(email, "GET", "/follows");
  if (answer.kind !== "ok" || !Array.isArray(answer.data)) return undefined;
  return strings(answer.data.map((f: { author?: unknown } | null) => f?.author));
}

export const savePreferences = (email: string, preferences: PaperPreferences) =>
  change("You’re subscribed to Daily Papers.", email, "POST", "/subscribe", { preferences });

export const stopPapers = (email: string) =>
  change("You won’t get Daily Papers emails any more.", email, "DELETE", "/subscribe");

export const followAuthor = (email: string, author: string) =>
  change(`You’re following ${author}.`, email, "PUT", "/follow", { author });

export const unfollowAuthor = (email: string, author: string) =>
  change(`You no longer follow ${author}.`, email, "DELETE", `/follow?author=${encodeURIComponent(author)}`);
