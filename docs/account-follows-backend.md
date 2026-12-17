# Account follows, and Google and GitHub login: what the backend needs

OpenVals is a web application, so what a person does while logged in has to
belong to their account. Today the authors someone follows are remembered only
in one browser, they can unfollow only from an email, and login takes only an
email and password. This document lists the backend work that fixes all three.

| # | Work | Size | Without it |
|---|---|---|---|
| 1 | Follows API: list, add, remove | 3 routes, 1 table | Follows don't appear on other devices; no unfollow button |
| 2 | Existing followers and the email job | 1 migration, 1 job change | People get emails for authors they unfollowed |
| 3 | Google and GitHub login that returns to this app | 2 routes | People without a password can't log in here |

1 and 2 ship together. 3 is separate and can come later.

## What already exists

Checked on 2026-12-15 against `https://prod.openvalidations.com/api/v1`,
without logging in:

| Route | State |
|---|---|
| `POST /auth/login`, `POST /auth/mfa/verify` | Used by this app today |
| `GET /auth/me` | Works with `Authorization: Bearer <accessToken>` |
| `POST /auth/refresh` | Exists; takes `{ "refreshToken": "…" }` |
| `POST /auth/logout` | Exists; needs the bearer token |
| Follows | No route at `/me/follows` |
| Google or GitHub | No route at `/auth/google`, `/auth/github`, `/auth/oauth/google` or `/auth/sso/google` |

Everything below uses the same API, the same bearer token and the same response
shape: `{ "data": …, "meta": …, "error": { "code", "message", "details" } }`.

## How this app will call it

The browser calls this app's own server, and that server calls the API. Access
and refresh tokens stay in secure, HttpOnly cookies that page scripts can't read.

```
browser  →  this app's server (/api/account/…)  →  prod.openvalidations.com/api/v1
            keeps the tokens in HttpOnly cookies     bearer token
```

So the new routes need **no CORS changes**, and Follow also works on localhost
and on Vercel preview links. This app's server does its own cross-site request
checks.

## 1. Follows API

All three routes need a logged-in person. The person comes from the token,
never from the request body.

### List: `GET /me/follows?type=author`

```json
{
  "data": [
    { "type": "author", "key": "Jekaterina Novikova", "createdAt": "2026-12-15T10:24:00Z" }
  ],
  "meta": { "total": 1 },
  "error": null
}
```

Newest first. Return all of them; the limit below keeps the list short.

### Follow: `PUT /me/follows`

```json
{ "type": "author", "key": "Jekaterina Novikova" }
```

Returns `200` with the follow. Following the same author again changes nothing
and also returns `200`, so a double click or a retry is safe.

### Unfollow: `DELETE /me/follows?type=author&key=Jekaterina%20Novikova`

Returns `204`, also when the person wasn't following that author.

### Rules

- `type` is `author` for now. It is there so that models or datasets can be followed later without new routes.
- `key` is the author's name as arXiv lists it: 1 to 100 characters, spaces trimmed and repeated spaces made one. Compare names ignoring upper and lower case; keep the spelling first saved.
- At most 500 follows per person.
- Follows belong to the **user**, not their organization, so any role can follow.
- Company and role are **not** required. Follow must never open a form for a logged-in person.
- Deleting the user deletes their follows.

| Case | Status | `error.code` |
|---|---|---|
| No token, or expired | 401 | `unauthorized` |
| Bad `type` or `key` | 422 | `validation_failed` |
| Over 500 follows | 409 | `follow_limit_reached` |
| Too many requests (suggested: 60 a minute per person) | 429 | `rate_limited` |

`error.message` is shown to the person, so write it as a plain sentence.

### Suggested table

```sql
create table user_follows (
  user_id     uuid        not null references users(id) on delete cascade,
  type        text        not null,
  key         text        not null,  -- as first saved, for display
  key_folded  text        not null,  -- lower case, for comparing
  created_at  timestamptz not null default now(),
  primary key (user_id, type, key_folded)
);
create index on user_follows (type, key_folded);  -- for the email job
```

## 2. Existing followers and the emails

People already follow authors through `POST /portal/v1/public/blog/subscribe`
with `"list": "author"`, stored by email address
([papers-subscriptions-backend.md](papers-subscriptions-backend.md), sections 5 to 7).
That form stays for people without an account.

- **Who gets an email:** everyone in `user_follows` for that author, plus everyone on the email list for that author. One email per address, never two.
- **Join them up:** when someone logs in with a **verified** email, copy that address's author follows into `user_follows` once and remove them from the email list. Never do this for an unverified email, or anyone could see who another person follows.
- **"Unfollow" in an email** must remove the `user_follows` row too, so the app's button changes back to Follow.
- **"Unsubscribe from everything"** stops the emails but keeps the follows. Store it as a setting on the user.
- **Two databases?** Accounts are served by `prod.openvalidations.com` and subscribers by `dev-api.openvalidations.com`. If they don't share a database, keep follows with the accounts and let the email job read them from there.

## 3. Google and GitHub login

The browser goes to the API, the API talks to Google or GitHub, and the person
comes back to this app with a short code. Tokens are never put in a URL.

### Start: `GET /auth/oauth/{provider}/start`

`provider` is `google` or `github`. Query:

| Field | Meaning |
|---|---|
| `redirect_uri` | Where to come back to. Must match an allowed address exactly |
| `state` | Random text from this app, returned unchanged |
| `code_challenge` | SHA-256 of a secret this app keeps (PKCE, method `S256`) |

It redirects to the provider. When the person is done, the API redirects to:

- `redirect_uri?code=<one-time code>&state=<state>` on success
- `redirect_uri?error=<code>&state=<state>` otherwise: `access_denied`, `email_not_verified`, `account_not_found` or `server_error`

### Finish: `POST /auth/oauth/exchange`

```json
{ "code": "…", "codeVerifier": "…", "redirectUri": "https://openvalidations.com/auth/callback" }
```

Returns exactly what `POST /auth/login` returns: `{ accessToken, refreshToken }`,
or `{ mfaRequired, mfaToken }` when the account uses two-step login.

### Rules

- The code works once, for 60 seconds, and only with the matching `codeVerifier` and `redirectUri`.
- Match accounts by the provider's own user id. The first time, link to an existing account only if the provider says the email is verified.
- If there is no account, return `account_not_found`; this app then offers Sign Up. Signup needs an organization name, so don't create accounts silently.
- Allowed `redirect_uri` values, as a setting and with no wildcards:
  - `https://openvalidations.com/auth/callback`
  - `https://www.openvalidations.com/auth/callback`
  - `http://localhost:3001/auth/callback` (development only)
  - the fixed Vercel address of `Dev-testing` (development only)

## Done when

- [ ] Follow an author on a laptop, log in on a phone, and the author is under Following.
- [ ] Click Following to unfollow: it stays unfollowed after a refresh, and the next email leaves that author out.
- [ ] Unfollow from an email: the app's button says Follow again.
- [ ] An account with no company or role follows in one click.
- [ ] Following twice gives one row and one email.
- [ ] One person can't read or change another person's follows.
- [ ] Someone who followed by email before sees those authors after logging in with that verified email.
- [ ] A Google account logs in and returns to the page it started from; the same code used twice is refused.

## Questions for the backend team

1. How long do access and refresh tokens last, and does `/auth/refresh` return a new refresh token each time?
2. Does `GET /auth/me` say whether the email is verified? Section 2 depends on it.
3. Do the accounts and the subscribers share a database?
4. Is there a development copy of the accounts API with test users? This app needs one to test without real accounts.
5. Where does Google and GitHub login run today, and can section 3 reuse it?

## What this app does once these are ready

- Keep the session in HttpOnly cookies on its own server, and renew it with `/auth/refresh`.
- Read and change follows through the API instead of browser storage.
- Make **Following** a button that unfollows.
- Add "Continue with Google" and "Continue with GitHub" to the login page.
