/**
 * Subscribing as the remembered person: one call for the blog, Daily Papers or
 * an author. Someone who is logged in goes through their account (papersApi);
 * everyone else, and the blog, through the public form's API (blogSubscribe).
 */

import { FOLLOW_AUTHORS_ENABLED, PAPERS_PREFERENCES_ENABLED, subscribeToBlog, type PaperPreferences, type SubscribeResult } from "../blogSubscribe";
import {
  addSubscription,
  getAccount,
  removeSubscription,
  setPapersRecord,
  setProfile,
  type Profile,
  type SubscriptionKey,
} from "./accountStore";
import { followAuthor, readFollows, readPreferences, savePreferences, stopPapers, unfollowAuthor } from "./papersApi";

export type Target = { list: "blog" | "papers" | "author"; author?: string };

/** What a Subscribe button really signs up for: Daily Papers is the blog list until its picks are on */
export function subscriptionKey({ list, author }: Target): SubscriptionKey {
  if (list === "author" && author) return `author:${author}`;
  return list === "papers" && PAPERS_PREFERENCES_ENABLED ? "papers" : "blog";
}

/** Every paper, daily: what one click gives until someone picks topics */
export const DEFAULT_PREFERENCES: PaperPreferences = { subjects: [], topics: [], frequency: "daily" };

const isLoggedIn = (email: string) => {
  const account = getAccount();
  return Boolean(account?.loggedIn && account.profile.email.toLowerCase() === email.toLowerCase());
};

/** Through the person's login; null when that isn't possible and the public form should be used */
async function subscribeLoggedIn(email: string, key: SubscriptionKey, author?: string, preferences?: PaperPreferences) {
  if (!isLoggedIn(email)) return null;
  if (key.startsWith("author:") && author) return followAuthor(email, author);
  if (key !== "papers") return null;
  // One click must not replace picks made earlier, perhaps on another device
  if (!preferences && (await readPreferences(email))) return { ok: true as const, message: "You’re already subscribed to Daily Papers." };
  return savePreferences(email, preferences ?? DEFAULT_PREFERENCES);
}

export async function subscribeAs(
  profile: Profile,
  target: Target,
  { preferences, website = "" }: { preferences?: PaperPreferences; website?: string } = {},
): Promise<SubscribeResult> {
  const key = subscriptionKey(target);
  const result =
    (await subscribeLoggedIn(profile.email, key, target.author, preferences)) ??
    (await subscribeToBlog({
      ...profile,
      website,
      ...(key === "papers" ? { list: "papers" as const, preferences: preferences ?? DEFAULT_PREFERENCES } : {}),
      ...(key.startsWith("author:") ? { list: "author" as const, author: target.author } : {}),
    }));
  if (result.ok) {
    setProfile(profile);
    addSubscription(key);
  }
  return result;
}

/** Unfollows an author or stops Daily Papers; null when the person has to log in again first */
export async function unsubscribeAs(profile: Profile, target: Target): Promise<SubscribeResult | null> {
  const key = subscriptionKey(target);
  if (key === "blog" || !isLoggedIn(profile.email)) return null;
  const result =
    key === "papers" ? await stopPapers(profile.email) : await unfollowAuthor(profile.email, target.author ?? "");
  if (result?.ok) removeSubscription(key);
  return result;
}

/** Copies what the backend has for this person, so the buttons are right on every device */
export async function syncSubscriptions(email: string): Promise<void> {
  const before = getAccount()?.subscriptions ?? [];
  const [preferences, authors] = await Promise.all([
    PAPERS_PREFERENCES_ENABLED ? readPreferences(email) : undefined,
    FOLLOW_AUTHORS_ENABLED ? readFollows(email) : undefined,
  ]);
  // Something clicked while we were asking is newer than the answer
  const added = (getAccount()?.subscriptions ?? []).filter((key) => !before.includes(key));
  setPapersRecord(email, { papers: preferences === undefined ? undefined : preferences !== null, authors });
  added.forEach(addSubscription);
}
