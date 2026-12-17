# One-click subscribe and follow

A visitor logs in once (or fills in the form once). After that, every Subscribe
and Follow button works with one click.

```
AccountMenu, SubscribeDialog,         what people see
/auth/login
        │
useAccount · subscriptions.ts         "subscribe as the remembered person"
        │
   ┌────┴─────────────┬────────────────────┐
accountStore.ts   appAuth.ts          blogSubscribe.ts
this browser      the app's login     the subscriptions API
```

- **`src/lib/account/appAuth.ts`** is the only file that knows the app's login
  API (`NEXT_PUBLIC_OPENVALS_APP_URL` + `/api/v1`). It logs in, reads
  `/auth/me`, and drops the tokens.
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
- "Subscribed" is what this browser remembers. The API can't be asked who is
  subscribed, so unsubscribing from an email, or using another device, doesn't
  show here. One click on a new device also resets Daily Papers picks to
  "everything, daily".
- The subscriptions API accepts requests from openvalidations.com only, so
  subscribing fails on localhost. Logging in works there.
- Accounts that only use Google or another single sign-on have no password:
  they use "Continue without an account" once.
