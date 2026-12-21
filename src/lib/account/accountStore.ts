/**
 * Who this browser subscribes as, and what it has subscribed to: the profile
 * from a login (or from the form, filled in once) kept in localStorage. No
 * password or token is ever stored.
 *
 * The backend's subscriber list is the real record. Logging in copies it here
 * (syncSubscriptions); in between, someone who unsubscribes from an email still
 * sees Subscribed.
 */

export type Profile = { name: string; email: string; company: string; role: string };

/** "papers", "blog" or "author:<name>" */
export type SubscriptionKey = "papers" | "blog" | `author:${string}`;

/** `loggedIn`: they logged in, rather than only filling in the subscribe form */
export type Account = { profile: Profile; subscriptions: SubscriptionKey[]; loggedIn: boolean };

const STORAGE_KEY = "openvals_website_account";
const listeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cached: Account | null = null;
/** Used when the browser blocks localStorage: remembered until the page closes */
let memory: string | null = null;

function read(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? memory;
  } catch {
    return memory;
  }
}

function parse(raw: string | null): Account | null {
  if (!raw) return null;
  try {
    const { profile, subscriptions, loggedIn } = JSON.parse(raw) as Partial<Account>;
    if (typeof profile?.email !== "string" || !profile.email) return null;
    const text = (v: unknown) => (typeof v === "string" ? v : "");
    return {
      profile: { name: text(profile.name), email: profile.email, company: text(profile.company), role: text(profile.role) },
      subscriptions: Array.isArray(subscriptions) ? subscriptions : [],
      loggedIn: loggedIn === true,
    };
  } catch {
    return null;
  }
}

/** The account, or null when nobody is logged in. Same object until it changes */
export function getAccount(): Account | null {
  const raw = read();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parse(raw);
  }
  return cached;
}

function write(account: Account | null) {
  memory = account ? JSON.stringify(account) : null;
  try {
    if (memory) window.localStorage.setItem(STORAGE_KEY, memory);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Kept in memory instead
  }
  listeners.forEach((l) => l());
}

/** Remember a profile; another person's subscriptions are not carried over */
export function setProfile(profile: Profile, { loggedIn = false } = {}) {
  const before = getAccount();
  const same = before?.profile.email.toLowerCase() === profile.email.toLowerCase();
  write({
    profile,
    subscriptions: same && before ? before.subscriptions : [],
    loggedIn: loggedIn || (same && before ? before.loggedIn : false),
  });
}

export function addSubscription(key: SubscriptionKey) {
  const account = getAccount();
  if (account && !account.subscriptions.includes(key)) {
    write({ ...account, subscriptions: [...account.subscriptions, key] });
  }
}

export function removeSubscription(key: SubscriptionKey) {
  const account = getAccount();
  if (account) write({ ...account, subscriptions: account.subscriptions.filter((s) => s !== key) });
}

/** Replaces what is remembered with the backend's record; undefined parts stay as they are */
export function setPapersRecord(email: string, { papers, authors }: { papers?: boolean; authors?: string[] }) {
  const account = getAccount();
  if (!account || account.profile.email.toLowerCase() !== email.toLowerCase()) return;
  const kept = account.subscriptions.filter(
    (s) => (s !== "papers" || papers === undefined) && (!s.startsWith("author:") || !authors),
  );
  write({
    ...account,
    subscriptions: [...kept, ...(papers ? (["papers"] as const) : []), ...(authors ?? []).map((a) => `author:${a}` as const)],
  });
}

export const signOut = () => write(null);

/** Also hears changes made in other tabs */
export function subscribeToAccount(listener: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** The subscriptions API needs all four */
export const isComplete = (p: Profile) => Boolean(p.name && p.email && p.company && p.role);
