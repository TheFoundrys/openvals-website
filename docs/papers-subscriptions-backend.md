# Personalized Daily Papers emails: what the backend needs

The website side is ready. Each subscriber picks the papers they want, and the
backend sends each person only the papers that match their picks. This document
lists what the Playground API (blog subscriptions) needs so that this works.

## 1. What the website sends

It uses the same endpoint as blog subscriptions: `POST /portal/v1/public/blog/subscribe`.
The Daily Papers form adds two fields:

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "company": "Acme",
  "role": "Engineer",
  "website": "",
  "list": "papers",
  "preferences": {
    "subjects": ["cs.CR", "cs.CL"],
    "topics": ["Red teaming", "Hallucination"],
    "frequency": "daily"
  }
}
```

| Field | Values | Meaning |
|---|---|---|
| `list` | `"blog"` (default when missing) or `"papers"` | Which emails the person wants. One email address can be on both lists. |
| `preferences.subjects` | Any of `cs.AI`, `cs.CL`, `cs.LG`, `cs.CR`, `cs.CY` | arXiv subject classes. An empty list means all of them. |
| `preferences.topics` | Any of `Evaluation`, `Safety`, `Red teaming`, `Hallucination`, `Reliability`, `Privacy & fairness`, `Governance` | OpenVals topics. An empty list means all of them. |
| `preferences.frequency` | `"daily"` or `"weekly"` | Daily sends one email after each arXiv listing (Monday to Friday). Weekly sends one email a week. |

Subscribing again with the same email and list updates that person's preferences.

The form only shows these picks, and only sends `list` and `preferences`, when
the website's Vercel setting `NEXT_PUBLIC_PAPERS_SUBSCRIBE_PREFERENCES=true` is
set. Set it once the backend stores them. Until then, the Daily Papers Subscribe
button signs people up for the blog, as it does today.

## 2. Papers feed

`GET https://openvalidations.com/papers/feed.json` is a JSON Feed 1.1 that is
cached for 15 minutes. It holds the OpenVals-related papers from arXiv's last
5 daily listings, newest first. Each item looks like this:

```json
{
  "id": "https://openvalidations.com/papers/2612.02865",
  "title": "What Gets Lost in the Mix: …",
  "url": "https://openvalidations.com/papers/2612.02865",
  "external_url": "https://arxiv.org/abs/2612.02865",
  "summary": "First one or two sentences of the abstract.",
  "date_published": "2026-12-01T22:38:43.000Z",
  "authors": [{ "name": "…" }],
  "tags": ["cs.CL", "cs.AI", "Safety", "Red teaming"],
  "_openvals": {
    "arxiv_id": "2612.02865",
    "listing_day": "2026-12-03",
    "subjects": ["cs.CL", "cs.AI"],
    "topics": ["Safety", "Red teaming"],
    "pdf_url": "https://arxiv.org/pdf/2612.02865"
  }
}
```

The top-level `_openvals.latest_listing_day` field gives the newest arXiv listing in the feed.

## 3. Sending

- **Daily:** arXiv announces new papers at 20:00 US Eastern from Sunday to Thursday. Read the feed after that, for example at 21:00 ET. For each new `listing_day`, send each daily subscriber the items whose `listing_day` is that day and that match their picks.
- **Weekly:** Once a week (for example Saturday), send the items with a `listing_day` in that week that match the subscriber's picks.
- **Matching:** an item matches when (`subjects` is empty, or it shares at least one subject with the item) AND (`topics` is empty, or it shares at least one topic with the item).
- **No matches:** skip anyone with no matching papers. Don't send an empty email.
- **One email per paper:** send each paper to each person only once. Key on `arxiv_id` and the email address.
- **Unsubscribe:** keep the unsubscribe link in every email, and add a "Change what you get" link. That can be a backend page that edits the preferences, using the same token as unsubscribe.

## 4. Admin (Playground → Blog subscribers)

- Show each subscriber's list, subjects, topics and frequency, and include them in the CSV export.
- Email history: record Daily Papers sends separately from blog posts.

---

# Following an author

On an author's page (`/papers/authors/<name>`, linked from every author name on
a paper page), a **Follow** button lets someone get an email whenever that
author posts a new paper on arXiv.

## 5. What the website sends

It uses the same endpoint, `POST /portal/v1/public/blog/subscribe`:

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "company": "Acme",
  "role": "Engineer",
  "website": "",
  "list": "author",
  "author": "Jekaterina Novikova"
}
```

- `author` is the name exactly as arXiv lists it, up to 100 characters.
- One person can follow several authors. Store one row for each pair of email and author.
- Following the same author again with the same email does nothing.

The website shows the Follow button only when the Vercel setting `NEXT_PUBLIC_FOLLOW_AUTHORS=true` is set. Set it once the backend stores `list` and `author`.

## 6. Author feed

`GET https://openvalidations.com/papers/authors/<url-encoded name>/feed.json`
is a JSON Feed 1.1 that is cached for an hour. It holds the author's 25 newest arXiv papers, newest first, and its items have the same shape as `/papers/feed.json`. For example:

`https://openvalidations.com/papers/authors/Jekaterina%20Novikova/feed.json`

You can also query arXiv directly with `https://export.arxiv.org/api/query?search_query=au:"<name>"&sortBy=submittedDate&sortOrder=descending`. arXiv asks for no more than 1 request every 3 seconds.

## 7. Sending

- Once a day, after arXiv's 20:00 ET announcement, read the feed for each author that anyone follows. Fetch each author once, not once per follower.
- **First fetch:** the first time you read an author's feed, record every `_openvals.arxiv_id` in it as already seen, so a new follower doesn't get the author's old papers.
- **Later fetches:** an id you haven't seen before is a new paper. Email it to everyone who follows that author, and send each paper to each person only once.
- **One email per person:** if a person follows several authors who posted that day, put the new papers in one email.
- **Links in the email:** include "Unfollow <author>" (removes just that author) and "Unsubscribe from everything".
- **Same name, different people:** arXiv has no author IDs in its API, so people with the same name share one feed. Mention this on the unfollow page if it causes complaints.
