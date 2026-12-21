# Daily Papers emails: the backend is built

This answers `docs/papers-subscriptions-backend.md`. Everything in that document is
implemented in the Playground API. This page covers what changed, what you need to
do, and the one thing that is still blocking us.

---

## 1. The one thing we need from you

**`/papers` is not on production.** `https://openvalidations.com/papers/feed.json`
returns the website's HTML page, not JSON, and commit `8f76fbb` is only on
`Dev-testing`, not `main`. The backend reads the feeds from a configurable base URL,
so either of these unblocks us:

- **Merge `Dev-testing` to `main` and deploy**, so the documented URLs work; or
- **Send us the Vercel preview URL** for that branch and we point the backend at it
  while you finish.

Until one of those happens the digests cannot go out — there is nothing to read. The
rest of the system works now, so sign-ups are already being stored safely.

## 2. What to turn on, and in what order

Do these in order. Step 1 is safe today.

| Step | Action | Effect |
|---|---|---|
| 1 | Set `NEXT_PUBLIC_PAPERS_SUBSCRIBE_PREFERENCES=true` and `NEXT_PUBLIC_FOLLOW_AUTHORS=true` | Both forms go live. Picks and follows are stored correctly. **No emails are sent yet** beyond a confirmation to the person who just signed up. |
| 2 | Merge and deploy `/papers`, or send us the preview URL | The backend can read the feeds |
| 3 | We set `PAPERS_ENABLED=true` | Digests and author alerts start going out |

Step 1 no longer carries the old risk. Before this work, a `list=papers` sign-up was
silently added to the blog list; now it goes to the papers list, with the picks.

## 3. What you send — unchanged, with one caveat

The request shapes in your document are exactly what we accept. `POST
/portal/v1/public/blog/subscribe`, with `list` as `"blog"` (or missing), `"papers"`
or `"author"`. Nothing about the existing blog form changed.

**The caveat: we validate the vocabularies and reject anything we don't recognise,
rather than dropping it.** A dropped value would silently send someone the wrong
papers, so we'd rather the form fails loudly and you hear about it.

- `preferences.subjects` — only `cs.AI`, `cs.CL`, `cs.LG`, `cs.CR`, `cs.CY`
- `preferences.topics` — only `Evaluation`, `Safety`, `Red teaming`, `Hallucination`,
  `Reliability`, `Privacy & fairness`, `Governance`
- `preferences.frequency` — only `daily` or `weekly`
- `list` — only `blog`, `papers`, `author`
- `author` — a name, max 100 characters

Case and surrounding spaces don't matter (`"red teaming"` is fine). An empty or
missing `subjects`/`topics` means **all** of them, as your document specifies.

**If you add a subject or topic to the form, tell us** — it needs adding on our side
in the same release, or that option will 400.

## 4. What you get back

Always the standard envelope:

```json
{ "data": { "success": true, "message": "You're subscribed to Daily Papers. A confirmation email is on its way." }, "error": null }
```

**Please show `data.message` rather than your own fixed string.** It differs in ways
the person needs to know:

| Situation | `message` |
|---|---|
| New papers sign-up | You're subscribed to Daily Papers. A confirmation email is on its way. |
| Subscribed again (picks updated) | Your picks are updated. The next email will use them. |
| New follow | You're following *Name*. We'll email you when they post a new paper. |
| Already following | You already follow *Name*. |

On failure, HTTP 400 and `error.message` is written for a human — safe to show as-is:

```json
{ "data": null, "error": { "code": "VALIDATION_ERROR", "message": "Unknown subjects \"cs.ZZ\". Allowed: cs.AI, cs.CL, cs.LG, cs.CR, cs.CY", "details": null } }
```

Codes you may see: `VALIDATION_ERROR` (400) and `RATE_LIMITED` (429).

## 5. Rate limits

Per IP, per minute:

- **5** sign-ups (`blog` and `papers` share this budget)
- **15** author follows — separate and higher, because following several authors in
  one browsing session is normal

The Follow button should still handle a `RATE_LIMITED` reply gracefully, but with 15
a minute a real person will not hit it.

## 6. Pages you do *not* need to build

All of these are served by the Playground API and linked from the email footers. No
website work, no routes for you to add:

| Page | What it does |
|---|---|
| Unsubscribe | Confirm page, then stops the digest |
| **Change what you get** | A real form: subject checkboxes, topic checkboxes, daily/weekly. Saves and confirms. |
| Unfollow *Author* | Removes just that author |
| Unsubscribe from everything | Stops the digest and every author follow |

They are plain, `noindex`, styled to match the emails, and each link back to
`openvalidations.com/papers`. Every GET is a confirm page only — a link scanner
cannot unsubscribe anyone, and Gmail/Outlook's native Unsubscribe button works
through RFC 8058 one-click.

Each link is signed and scoped to one action, so an "Unfollow Jane Doe" link can only
ever unfollow Jane Doe — not unsubscribe the person or touch another author.

"Unsubscribe from everything" covers the papers digest and all author follows. It
deliberately leaves the **blog** list alone, since that is a separate consent; the
page says so.

## 7. The sending rules, as implemented

Straight from your section 3 and 7:

- **Daily** — fires after 21:00 ET, using the feed's `_openvals.latest_listing_day`
  as the day. We read the day from the feed rather than our clock, so the schedule
  follows arXiv, not our server's timezone.
- **Weekly** — Saturdays, covering that ISO week's listing days.
- **Matching** — `(subjects empty OR shares ≥1) AND (topics empty OR shares ≥1)`.
- **No matches, no email.** Nobody gets an empty digest.
- **One email per paper per person**, keyed on `arxiv_id` + email. This holds *across*
  email types too: if a paper reaches you in the digest, the author alert won't
  repeat it.
- **Authors** — each author's feed is read once per run, not once per follower, with
  3 seconds between fetches (arXiv's stated limit).
- **First fetch of an author sends nothing.** Every id in that first read is recorded
  as seen, so a new follower never gets a backlog. We seed at the moment someone
  follows, so this is in place before the first run.
- **One email per person**, however many of their followed authors posted. A paper
  co-authored by two people you follow appears once, under the first of them.

A run missed because the API was down does not get skipped — the next check picks it
up, because "already sent" is a database fact, not a clock reading.

## 8. Admin

Playground → Website → **Daily Papers**: subscribers with their subjects, topics and
frequency; author follows; per-author feed health; and the send history, kept separate
from blog posts. CSV export on both lists, with a `list` column so a blog export and a
papers export concatenate cleanly.

## 9. How you can test step 1 today

With the Vercel flags on, against production or a preview:

1. Subscribe through the Daily Papers form with a couple of subjects and topics. You
   should get a confirmation email **listing the picks you chose** — that email is
   proof they were stored, not defaulted.
2. Click **Change what you get** in that email. The form should show your picks
   already ticked. Change them, save, reopen the link: the new picks should be ticked.
3. Click Follow on an author page. You get a "You're following *Name*" email. Click
   Follow again — the button should report that you already follow them, not error.
4. Click **Unfollow** in that email, confirm, and the follow is removed.

Tell us the address you used and we can confirm what landed in the database.

Steps 1–4 are the whole contract between us. The digests themselves need section 1
resolved first.

---

## Appendix: feed fields we rely on

From `/papers/feed.json` — please keep these stable:

- top-level `_openvals.latest_listing_day` — drives the daily schedule
- per item, `_openvals.arxiv_id` — the dedupe key; an item without one is skipped
- per item, `_openvals.listing_day` — which day's digest it belongs to
- per item, `_openvals.subjects` and `_openvals.topics` — the matching split. If both
  are ever missing we fall back to filtering `tags`, but the explicit split is what
  we want.
- `title`, `url`, `summary`, `authors[].name`, `external_url`, `_openvals.pdf_url` —
  all used in the email; only `title` and `arxiv_id` are required.

Author feeds use the same item shape, which is what makes one parser enough for both.
