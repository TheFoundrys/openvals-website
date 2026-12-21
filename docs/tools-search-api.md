# Tools search

`/tools` is a free page anyone can open: 50 websites in eight groups, one search
box, and live results from the sites that offer an open API. `/api/v1/search` is
the paid version for developers, described for them at `/tools/api`.

## The API

```bash
curl -H "Authorization: Bearer <key>" \
  "https://openvalidations.com/api/v1/search?q=merge%20pdf&limit=5"
```

| Parameter | Meaning |
|---|---|
| `q` | What to search for, 1 to 200 characters. Required. |
| `category` | `research`, `learning`, `web`, `media`, `design`, `code`, `privacy` or `files` |
| `limit` | Results per list, 1 to 10. Default 5. |

```json
{
  "data": {
    "query": "merge pdf",
    "tools": [{ "id": "openvals-pdf", "name": "Merge and split PDFs", "url": "https://openvalidations.com/tools/pdf-pages", "category": "files",
                "category_name": "Files and PDFs", "description": "Join PDFs or keep only the pages you need", "note": null }],
    "sources": [{ "id": "doaj", "name": "DOAJ", "status": "ok", "results": [{ "title": "…", "url": "…", "detail": "…" }] }],
    "links": [{ "id": "semantic-scholar", "name": "Semantic Scholar", "url": "https://www.semanticscholar.org/search?q=merge%20pdf" }],
    "remaining": 99
  },
  "error": null
}
```

`links` are tools that open with the search filled in. `q` can also be a DOI, a
website (`github.com`) or a terminal command (`tar -xzf a.tgz`); each goes only to
the tools that understand it.

One search costs one unit. A bad request (400) is refused before charging.

| Status | `error.code` |
|---|---|
| 400 | `INVALID_QUERY`, `INVALID_CATEGORY`, `INVALID_LIMIT` |
| 401 | `INVALID_KEY` |
| 402 | `PAYMENT_REQUIRED`: no searches left |
| 429 | `RATE_LIMITED` |
| 503 | `UNAVAILABLE`: billing is off or not answering |

## What the Playground backend needs to add

Accounts, keys and Razorpay already live there, so the app doesn't keep a second
set. It needs one endpoint, called once per search:

```
POST <TOOLS_BILLING_URL>
Authorization: Bearer <the customer's key>
X-Service-Secret: <TOOLS_BILLING_SECRET>

{ "product": "tools-search", "units": 1, "request_id": "<uuid>" }
```

- Check `X-Service-Secret` first, then the key.
- Take one unit and answer `200 { "data": { "remaining": 99 } }`. Do both in one
  transaction, so two searches at once can't spend the same unit.
- Charge a `request_id` only once.
- `401` unknown key, `402` nothing left, `429` too many requests.

It also needs a way to buy searches (a Razorpay product) and to create and cancel
a key. Any other answer, or none within 5 seconds, refuses the search.

## Settings

| Variable | Use |
|---|---|
| `TOOLS_BILLING_URL`, `TOOLS_BILLING_SECRET` | The endpoint above |
| `TOOLS_TEST_KEY_HASHES` | Before billing exists: SHA-256 hashes of test keys, separated by commas. Ignored once `TOOLS_BILLING_URL` is set. |
| `TOOLS_CONTACT_EMAIL` | The company address sent to Unpaywall and Open Library, which ask who runs the app. Never a visitor's. Unpaywall doesn't work without it. |
| `WOLFRAM_APP_ID` | Optional. Short answers on the free page. The free plan is non-commercial only, 2,000 calls a month: agree terms with Wolfram before setting it in Production. Answers may not be cached, and our Terms of Use must carry the text in section "Disclaimer" of their API terms. |
| `OPENALEX_API_KEY` | Optional. About 100 OpenAlex searches a day without a key, 1,000 with a free one. |

With none of them set, the page works (except DOI lookups) and the API answers 503.

## Where results come from

| Source | Free page | Paid API | Why |
|---|---|---|---|
| OpenAlex | yes | yes | Its data is CC0 and may be used in paid products. Replaces Unpaywall's keyword search, which closed on 18 September 2026. |
| Unpaywall | yes | yes | Finds the free copy of one paper, when the search is a DOI. Same data as OpenAlex. |
| DOAJ, OpenStax, Have I Been Pwned (breach list only) | yes | yes | Open APIs. Confirm the terms before selling. |
| Open Library | yes | no | Asks not to be the backend of high-traffic commercial services |
| Internet Archive | yes | no | Access is offered for research. Confirm before selling. |
| Semantic Scholar, Connected Papers, SciSpace, Consensus, Project Gutenberg, Open Culture, WolframAlpha, AlternativeTo, JustWatch, Radio Garden, VirusTotal, SimilarSites, archive.today, explainshell | opens with the search | same | `src/lib/tools/searchLinks.ts` |
| TinEye | opens with the search, when it is an image address | same | `src/lib/tools/searchLinks.ts` |
| Have I Been Pwned passwords | runs at `/tools/password-check` | no | Called from the visitor's browser. Only 5 characters of the password's hash are sent. |
| OpenVals' own JSON formatter, regex tester, image compressor and PDF tool | run at `/tools/…` | yes, as links | Made by us, because JSON Formatter, regex101 and Squoosh have no way to connect, and iLovePDF needs an account and the visitor's files. Everything stays in the browser. |
| Photopea | runs at `/tools/photopea` | link | Photopea allows other apps to show its editor |
| Semantic Scholar, WolframAlpha, VirusTotal, Raindrop.io, iLovePDF, Elicit, Consensus, JustWatch, Clipdrop (Cleanup.pictures) | link | link | Have an official API that needs our own account, and often a paid plan |
| Project Gutenberg | link | link | Blocks automated access |
| The rest | link | link | No official API found |

On 19 December 2026, remove.bg, Unscreen and Smartmockups redirected to Canva, and
summarize.tech was switched off. Their cards say so.
