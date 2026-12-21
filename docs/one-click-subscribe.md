# One-click subscribe and follow

A visitor logs in once (or fills in the form once). After that, every Subscribe
and Follow button works with one click.

```
AccountMenu, SubscribeDialog,         what people see
/auth/login
        │
useAccount · subscriptions.ts         "subscribe as the remembered person"
        │
   ┌────┴─────────────┬────────────────────┬─────────────────────┐
accountStore.ts   appAuth.ts          papersApi.ts          blogSubscribe.ts
this browser      the app's login     follows and papers,   the public form:
                                      once logged in        the blog, or no login
```

- **`src/lib/account/appAuth.ts`** is the only file that knows the app's login
  API (`NEXT_PUBLIC_OPENVALS_APP_URL` + `/api/v1`). It logs in, reads
  `/auth/me`, and keeps the access token in memory only, for `papersApi.ts`.
- **`src/lib/account/papersApi.ts`** is the only file that knows the logged-in
  papers API (`NEXT_PUBLIC_PAPERS_API_URL`, by default
  `https://playground.openvalidations.com/portal/v1/papers/me`). When there is no
  token, or the API can't be reached, the buttons use the public form instead.
- **`src/lib/account/accountStore.ts`** keeps name, email, company, role and the
  list of subscriptions in localStorage. Never a password or a token.
- **`src/lib/account/subscriptions.ts`** joins the two for the buttons.
- **`src/lib/blogSubscribe.ts`** is the only file that knows the subscriptions API.

## The flow

1. **Log In** in the header opens `/auth/login?next=<page>` and comes back to that page.
2. The header then shows the person's picture (`src/components/AccountMenu.tsx`),
   with the authors they follow and Log out. It shows only after a real login;
   filling in the subscribe form is not one (`loggedIn` in `accountStore.ts`).
3. On Daily Papers, an author's name opens `/papers/authors/<name>`: all their
   arXiv papers, 48 to a page, and a one-click Follow.

## Limits

- The app keeps its own login, so opening the workspace asks again.
- Logging in copies follows and Daily Papers from the backend. After that,
  "Subscribed" is what this browser remembers, so unsubscribing from an email
  doesn't show until the next login.
- The token is gone after a reload. Following still works then, through the
  public form; unfollowing here asks the person to log in again. Shared login
  removes this limit.
- The subscriptions API accepts requests from openvalidations.com only, so
  subscribing fails on localhost. Logging in works there.
- Accounts that only use Google or another single sign-on have no password:
  they use "Continue without an account" once.

## Shared login

`docs/papers-and-login-unified.md` describes logging in at the workspace instead
of here. It is built, and off until `NEXT_PUBLIC_SHARED_LOGIN_DOMAIN` is set:
Log in then opens the workspace and comes back, and the token comes from
`GET {APP_URL}/api/auth/token`.

Don't set it before the backend has all of these, or nobody can log in here.
On 2026-12-18 none of them were live:

- `GET /api/auth/token` (404)
- `/api/v1/auth/me` and `/auth/refresh` accepting the shared cookie
- the workspace's login returning to a full `?next=https://openvalidations.com/…` address
