/**
 * Blog subscriptions — the website only sends the subscribe form; the
 * OpenValidations backend stores subscribers, sends the welcome email, emails
 * new posts and hosts the unsubscribe page.
 *
 * API: POST {BASE}/portal/v1/public/blog/subscribe  (no auth; CORS-restricted
 * to the allowed website origins, so it is called from the browser).
 * Base URL: NEXT_PUBLIC_BLOG_API_URL, defaulting to the documented API
 * (https://playground.openvalidations.com serves the same routes).
 */

export const BLOG_API_URL = (process.env.NEXT_PUBLIC_BLOG_API_URL || "https://dev-api.openvalidations.com").replace(
  /\/+$/,
  "",
);

/**
 * Personalized Daily Papers emails: each subscriber picks arXiv subject
 * classes, OpenVals topics and how often. The backend stores them (see
 * docs/papers-subscriptions-backend.md); the picks are shown and sent only
 * when NEXT_PUBLIC_PAPERS_SUBSCRIBE_PREFERENCES is "true", otherwise the
 * Daily Papers Subscribe button is the plain blog subscription.
 */
export const PAPERS_PREFERENCES_ENABLED = process.env.NEXT_PUBLIC_PAPERS_SUBSCRIBE_PREFERENCES === "true";

/**
 * Following one author: an email when they post a new paper on arXiv. The
 * Follow button only shows when NEXT_PUBLIC_FOLLOW_AUTHORS is "true".
 */
export const FOLLOW_AUTHORS_ENABLED = process.env.NEXT_PUBLIC_FOLLOW_AUTHORS === "true";

export type PaperPreferences = {
  /** arXiv subject classes, e.g. ["cs.CR", "cs.CL"]; empty = all */
  subjects: string[];
  /** OpenVals topics, e.g. ["Red teaming"]; empty = all */
  topics: string[];
  frequency: "daily" | "weekly";
};

export type SubscribeInput = {
  name: string;
  email: string;
  company: string;
  role: string;
  /** Spam trap: rendered hidden and always sent empty; bots fill it in. */
  website: string;
  /** Which emails: the blog (default), Daily Papers, or one author's new papers */
  list?: "blog" | "papers" | "author";
  preferences?: PaperPreferences;
  /** With list "author": the author's name as arXiv lists it */
  author?: string;
};

export type SubscribeResult = { ok: true; message: string } | { ok: false; message: string };

const GENERIC_ERROR = "Something went wrong. Please try again later.";
const RATE_LIMITED = "Too many attempts. Please try again in a minute.";

type ApiResponse = {
  data?: { success?: boolean; message?: string } | null;
  error?: { code?: string; message?: string } | null;
};

export async function subscribeToBlog(input: SubscribeInput): Promise<SubscribeResult> {
  try {
    const res = await fetch(`${BLOG_API_URL}/portal/v1/public/blog/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });

    let json: ApiResponse | null = null;
    try {
      json = (await res.json()) as ApiResponse;
    } catch {
      json = null;
    }

    if (res.ok) {
      return { ok: true, message: json?.data?.message || "You're subscribed. A confirmation email is on its way." };
    }
    // The backend writes error.message for people, so show it when present
    if (res.status === 429 || json?.error?.code === "RATE_LIMITED") {
      return { ok: false, message: json?.error?.message || RATE_LIMITED };
    }
    if (res.status === 400 && json?.error?.message) {
      return { ok: false, message: json.error.message };
    }
    return { ok: false, message: GENERIC_ERROR };
  } catch {
    // Network failure or a CORS rejection (e.g. an origin not in BLOG_CORS_ORIGINS)
    return { ok: false, message: GENERIC_ERROR };
  }
}
