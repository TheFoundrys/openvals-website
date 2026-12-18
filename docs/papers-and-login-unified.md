# Papers + Unified Login — Website Developer Handoff

**Status:** Playground backend and app CORS are both landed. The website is the last piece.

**Scope of this doc:** everything you do inside `openvals-website`. The playground and app changes are already in — you don't touch either repo.

---

## 1. What changes for users

Today:
- Website has its own `/auth/login` password form and `/auth/signup` button-redirect.
- Follow / Subscribe dialogs ask for name + email and sometimes a password inline.

After this work:
- Website has **no** password form anywhere. `/auth/login` becomes a one-button redirect to the app, exactly like `/auth/signup` already is.
- A user who logged in on `prod.openvalidations.com` (or `dev.openvalidations.com`) is **automatically** logged in on the website on their next page load — we read the shared apex-domain cookie on `.openvalidations.com`.
- Follow an author = one click. Subscribe to Daily Papers = pick subjects/topics, one click. No forms, no fallbacks.
- Google / GitHub / Microsoft / email-code / anything else the app ever adds works automatically for the website too — the website never sees credentials.

---

## 2. The one open handshake decision (talk to the app team first)

The playground API authenticates calls with `Authorization: Bearer <accessToken>`. The app currently stores this token in `localStorage` after login — not readable cross-origin from the website.

Pick one with the app team **before** starting website work:

| Option | What the app adds | Website does |
|---|---|---|
| **A** *(recommended)* | `GET /api/auth/token` — reads the shared session cookie, returns `{ accessToken, expiresAt }` | Call it on first mutation, cache in memory until expiry, refresh on 401 |
| **B** | Nothing — reuse `POST /auth/refresh` if it already returns `{ accessToken }` in the body | Call `/auth/refresh` to get a Bearer, cache in memory |
| **C** | Enhance the playground proxy to accept cookies: resolve session cookie → Bearer server-side | Website just uses `credentials: "include"`, no token handling |

Option A is cleanest and smallest. Confirm with the app team which one they'll do. Everything else in this doc assumes **A**.

---

## 3. Delete

- `src/components/LoginForm.tsx` and its CSS
- The password form inside `src/app/auth/login/page.tsx` (keep the page, replace the body — see §4)
- From `src/lib/account/appAuth.ts`:
  - `logIn()` and anything it calls
  - `verifyCode()` / MFA flow
  - Any helper that `POST`s to `/auth/login` or `/auth/mfa/verify`

Keep: `readSharedSession()`, `endSharedSession()`, `toProfile()`, `APP_URL`, `SIGNUP_URL`, `WORKSPACE_URL`, `usesSharedLogin()`.

---

## 4. Rewrite `/auth/login`

Mirror the existing `/auth/signup` pattern:

```tsx
// src/app/auth/login/page.tsx
import { loginUrl } from "@/lib/account/appAuth";

export default function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  const next = searchParams.next ?? "/";
  return (
    <main className="auth-landing">
      <h1>Log in</h1>
      <p>Continue to OpenValidations to log in. Google, GitHub and email are all supported there.</p>
      <a className="btn-primary" href={loginUrl(next)}>Continue to log in</a>
    </main>
  );
}
```

---

## 5. Additions to `appAuth.ts`

```ts
export function loginUrl(next?: string) {
  const n = next ? `?next=${encodeURIComponent(next)}` : "";
  return `${APP_URL}/auth/login${n}`;
}

export function signupUrlFor(next?: string) {
  const n = next ? `?next=${encodeURIComponent(next)}` : "";
  return `${APP_URL}/auth/signup${n}`;
}

export function logoutUrl(next?: string) {
  const n = next ? `?next=${encodeURIComponent(next)}` : "";
  return `${APP_URL}/auth/logout${n}`;
}

// Option A token-exchange helper:
let cachedToken: { value: string; expiresAt: number } | null = null;
export async function getAccessToken(): Promise<string | null> {
  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt > now + 30_000) return cachedToken.value;
  if (!usesSharedLogin()) return null; // local dev or wrong host — fall back path elsewhere
  const res = await fetch(`${APP_URL}/api/auth/token`, { credentials: "include", cache: "no-store" });
  if (!res.ok) return null;
  const json = (await res.json()) as { accessToken?: string; expiresAt?: number };
  if (!json.accessToken) return null;
  cachedToken = { value: json.accessToken, expiresAt: json.expiresAt ?? now + 15 * 60_000 };
  return cachedToken.value;
}

export function clearAccessToken() {
  cachedToken = null;
}
```

---

## 6. Reading login state

Server components — every page that renders user-aware UI:

```tsx
import { readSharedSession, toProfile } from "@/lib/account/appAuth";

export default async function AuthorPage() {
  const session = await readSharedSession();
  const user = session ? toProfile(session) : null;
  return <AuthorView user={user} />;
}
```

Client components — one `useSession()` hook fed by a context your layout populates from the server-side session. **Do not** poll or re-fetch; the cookie is the source of truth and won't change mid-page. On navigation it re-reads naturally.

---

## 7. Logout

```ts
// In your header's "Log out" handler:
import { endSharedSession, logoutUrl, clearAccessToken } from "@/lib/account/appAuth";

async function handleLogout() {
  clearAccessToken();
  await endSharedSession(); // local cleanup
  window.location.href = logoutUrl(window.location.pathname); // kill app session, come back
}
```

The redirect through the app is important — without it the user stays logged in on the app, which is confusing and a security footgun.

---

## 8. Subscribe + Follow dialog

Simplify `src/components/SubscribeDialog.tsx` to **three states**. Nothing else.

### 8a. Logged out — one button, no form

```tsx
if (!user) {
  const label = mode === "author" ? `Log in to follow ${author}` : "Log in to subscribe";
  return (
    <a className="btn-primary" href={loginUrl(pathname)}>{label}</a>
  );
}
```

No name/email fallback. No inline password. Clicking takes them to the app, they authenticate however the app supports, and the browser lands back here already logged in.

### 8b. Logged in, Daily Papers list — picker + one-click Subscribe

```tsx
await papersMe("subscribe", { preferences: { subjects, topics, frequency } });
```

### 8c. Logged in, follow author — one click, no dialog

```tsx
await papersMe("follow", { author });
```

---

## 9. API client — `subscriptions.ts` rewrite

Replace the old `blogSubscribe` calls (for papers/author lists) with a thin client that goes through the app's proxy, cross-origin, with the Bearer token:

```ts
// src/lib/account/papersMe.ts
import { APP_URL, getAccessToken } from "./appAuth";

const BASE = `${APP_URL}/api/playground/portal/v1/papers/me`;

type Endpoint =
  | { kind: "subscribe"; body: { preferences: { subjects: string[]; topics: string[]; frequency: "daily" | "weekly" } } }
  | { kind: "subscription" }
  | { kind: "preferences"; body: { subjects: string[]; topics: string[]; frequency: "daily" | "weekly" } }
  | { kind: "unsubscribe" }
  | { kind: "follows" }
  | { kind: "follow"; body: { author: string } }
  | { kind: "unfollow"; author: string };

type ApiResult<T> = { data: T | null; error: { code: string; message: string } | null };

export async function papersMe<T = unknown>(action: Endpoint): Promise<ApiResult<T>> {
  const token = await getAccessToken();
  if (!token) return { data: null, error: { code: "UNAUTHORIZED", message: "Please log in to continue." } };

  const { method, path, body } = routeFor(action);
  const res = await fetch(`${BASE}${path}`, {
    method,
    credentials: "include",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return (await res.json()) as ApiResult<T>;
}

function routeFor(a: Endpoint): { method: string; path: string; body?: unknown } {
  switch (a.kind) {
    case "subscribe":    return { method: "POST",   path: "/subscribe",    body: a.body };
    case "subscription": return { method: "GET",    path: "/subscription" };
    case "preferences":  return { method: "PUT",    path: "/preferences",  body: a.body };
    case "unsubscribe":  return { method: "DELETE", path: "/subscribe" };
    case "follows":      return { method: "GET",    path: "/follows" };
    case "follow":       return { method: "PUT",    path: "/follow",       body: a.body };
    case "unfollow":     return { method: "DELETE", path: `/follow?author=${encodeURIComponent(a.author)}` };
  }
}
```

---

## 10. Endpoint reference

Base: `${APP_URL}/api/playground/portal/v1/papers/me`

| Method | Path | Body | Returns |
|---|---|---|---|
| `POST`   | `/subscribe`    | `{ preferences: { subjects, topics, frequency } }` | `{ success, message }` |
| `GET`    | `/subscription` | — | `{ email, subjects, topics, frequency, subscribedAt }` or `null` |
| `PUT`    | `/preferences`  | `{ subjects, topics, frequency }`  | `{ subjects, topics, frequency }` |
| `DELETE` | `/subscribe`    | — | `{ success }` |
| `GET`    | `/follows`      | — | `[{ author, followedAt }, …]` (max 500) |
| `PUT`    | `/follow`       | `{ author }` | `{ success, author, message }` |
| `DELETE` | `/follow?author=...` | — | `{ success, author }` |

Allowed values:
- `subjects`: `cs.CL`, `cs.CR`, `cs.AI`, `cs.LG`, `stat.ML` (full list in `/portal/v1/admin/papers/stats` response, field `subjects`)
- `topics`: `Safety`, `Red teaming`, `Evaluation`, `Alignment`, `Privacy & fairness`, `Interpretability` (same source, field `topics`)
- `frequency`: `daily` or `weekly`

Every response is `{ data, error }`. `error` is `null` on success, otherwise `{ code, message, details }`.

---

## 11. Error codes to surface

Show `error.message` **verbatim** — the API writes them for end-users.

| Code | What it means | What to do |
|---|---|---|
| `VALIDATION_ERROR`    | Bad subject/topic/frequency/author, or 500-follow limit hit | Show `error.message` |
| `RATE_LIMITED`        | More than 60 mutations in a minute for this user | "Try again in a moment" |
| `UNAUTHORIZED` (401)  | Session expired or token missing | Clear cached token, redirect to `loginUrl(currentPath)` |
| `UPSTREAM_UNREACHABLE` (502) | Playground offline | "Try again shortly" |

---

## 12. CORS + CSRF

- The app's proxy at `/api/playground/*` now echoes `Access-Control-Allow-Origin` for `openvalidations.com` and `www.openvalidations.com` with `Allow-Credentials: true`. Preflights are cached 10 minutes.
- **Always** send `credentials: "include"` on fetches (cookies carry the shared session; dropping them breaks the token-exchange call too).
- No CSRF token needed when you auth with `Authorization: Bearer` — CSRF only applies to cookie-only auth on the playground. The `Bearer` path is exempt in `apps/api/src/auth/auth.guard.ts`.

---

## 13. Local dev fallback

Shared cookies can't cross `localhost` ↔ `openvalidations.com`. Behind `process.env.NODE_ENV !== "production"`:

- `getAccessToken()` returns `null` → the dialog shows the old email-form flow
- That flow posts to the existing public endpoint `${PLAYGROUND_PUBLIC_URL}/portal/v1/public/blog/subscribe` with `list=papers` or `list=author` — this already works, it's the fallback we shipped last month

A tiny `NEXT_PUBLIC_LOCAL_AUTH=1` flag can force the fallback in a Vercel preview too if you need to test without a real app session.

---

## 14. Env vars

```
NEXT_PUBLIC_OPENVALS_APP_URL=https://prod.openvalidations.com     # prod
NEXT_PUBLIC_OPENVALS_APP_URL=https://dev.openvalidations.com      # staging
NEXT_PUBLIC_SHARED_LOGIN_DOMAIN=openvalidations.com               # already set, keep
NEXT_PUBLIC_LOCAL_AUTH=1                                           # local dev / previews
```

If the app team adds a different origin for the token-exchange endpoint (e.g. a dedicated auth subdomain), add a `NEXT_PUBLIC_OPENVALS_AUTH_URL` and use it in `getAccessToken()` only.

---

## 15. Follows data model (reassurance)

- Follows live in the playground DB table `PaperAuthorFollow` keyed on `(email, author)`.
- Email-signup follows (from the old email-form path) and authenticated follows share the same table — they merge by verified email naturally.
- The 500 cap is per email, enforced server-side. Attempting to follow a 501st returns `VALIDATION_ERROR` with a clear message — surface it.
- Unfollow is idempotent: hitting `DELETE /follow?author=X` twice is fine, both return `200 {success:true}`.
- Re-follow is idempotent: `PUT /follow { author }` for someone you already follow returns `200 {message: "You already follow X."}`.

---

## 16. Testing checklist

1. **Fresh user, logged out** → click Follow on an author page → lands on `${APP_URL}/auth/login?next=…` → sign in with Google → returns to author page → button now says **"Following"**.
2. **Already logged in on the app** → open the website in a new tab → header shows the user's name on first render, no login step, no flash.
3. **Rapid follow/unfollow** 6 authors in sequence → all succeed (per-user limit is 60/min).
4. **Click Log out** on the website → redirected to app logout → app clears cookies → returned to website → header shows "Log in" button, no stale UI.
5. **Open two tabs** → log out in one → refresh the other → logged-out UI on both.
6. **Open DevTools on `example.com`** → `fetch(${APP_URL}/api/playground/portal/v1/papers/me/follows, { credentials:"include" })` → browser blocks with CORS error (origin not allowlisted). ✓
7. **Expired token** → force the cache to a bad value → next mutation returns 401 → UI redirects to login.
8. **Preferences round-trip** → subscribe with `{subjects:[cs.CL], topics:[Safety], frequency:daily}` → `GET /subscription` returns the exact same values.

---

## 17. What NOT to do

- **Don't** add a Google / GitHub / any OAuth button to the website. The app handles all identity providers.
- **Don't** call the public `/portal/v1/public/*` endpoints for logged-in users. Those stay for the email-signup fallback only.
- **Don't** cache the access token in `localStorage` or `sessionStorage` — keep it in a module-level variable. It's refetchable any time the cookie is still good.
- **Don't** POST credentials from the website to anywhere, ever. If you find yourself wanting to, you're building the wrong thing.
- **Don't** forget `credentials: "include"` on the `getAccessToken()` fetch — without it the cookie doesn't ride along and you'll get 401 even for logged-in users.

---

## 18. Order of work

1. Confirm **option A / B / C** in §2 with the app team. Wait for A if that's the choice.
2. Delete the password form files (§3).
3. Rewrite `/auth/login` (§4).
4. Add helpers to `appAuth.ts` (§5).
5. Wire `useSession()` into the header (§6).
6. Wire logout through the app (§7).
7. Simplify `SubscribeDialog` to three states (§8).
8. Add the `papersMe()` client (§9).
9. Test everything in §16.

Rough estimate: ~1 day once §2 is decided.

---

## 19. Reach out if

- The app team isn't sure how to expose the token exchange (§2) — we can pair on it; options B and C are both acceptable fallbacks.
- `getAccessToken()` returns `null` for real logged-in users on prod — check `NEXT_PUBLIC_SHARED_LOGIN_DOMAIN` matches the actual cookie domain and the response from `/auth/me`.
- CORS blocks a request from a Vercel preview — add the preview origin to `NEXT_PUBLIC_WEBSITE_ORIGIN` in the app's env; it's already read into the allowlist.
- A follow fails with an unexpected 400 — paste the full response (code + message) into the handoff thread and we'll tell you which allowed value the picker is sending wrong.

---

**Owner (backend + app proxy):** playground team
**Owner (website):** you
**Status:** playground `papers/me` controller landed, app proxy CORS landed, awaiting §2 decision + website work
