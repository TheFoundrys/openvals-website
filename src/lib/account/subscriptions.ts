/**
 * Subscribing as the remembered person: one call for the blog, Daily Papers or
 * an author. Joins the saved profile (accountStore) to the subscriptions API
 * (blogSubscribe).
 */

import { PAPERS_PREFERENCES_ENABLED, subscribeToBlog, type PaperPreferences, type SubscribeResult } from "../blogSubscribe";
import { addSubscription, setProfile, type Profile, type SubscriptionKey } from "./accountStore";

export type Target = { list: "blog" | "papers" | "author"; author?: string };

/** What a Subscribe button really signs up for: Daily Papers is the blog list until its picks are on */
export function subscriptionKey({ list, author }: Target): SubscriptionKey {
  if (list === "author" && author) return `author:${author}`;
  return list === "papers" && PAPERS_PREFERENCES_ENABLED ? "papers" : "blog";
}

/** Every paper, daily: what one click gives until someone picks topics */
export const DEFAULT_PREFERENCES: PaperPreferences = { subjects: [], topics: [], frequency: "daily" };

export async function subscribeAs(
  profile: Profile,
  target: Target,
  { preferences = DEFAULT_PREFERENCES, website = "" }: { preferences?: PaperPreferences; website?: string } = {},
): Promise<SubscribeResult> {
  const key = subscriptionKey(target);
  const result = await subscribeToBlog({
    ...profile,
    website,
    ...(key === "papers" ? { list: "papers" as const, preferences } : {}),
    ...(key.startsWith("author:") ? { list: "author" as const, author: target.author } : {}),
  });
  if (result.ok) {
    setProfile(profile);
    addSubscription(key);
  }
  return result;
}
