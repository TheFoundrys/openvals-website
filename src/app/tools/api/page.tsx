import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES } from "@/lib/tools/catalog";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import ToolFrame from "../ToolFrame";
import tools from "../tools.module.css";
import styles from "../toolPage.module.css";

export const metadata: Metadata = pageMetadata("/tools/api");

const REQUEST = `curl -H "Authorization: Bearer YOUR_KEY" \\
  "${absoluteUrl("/api/v1/search")}?q=merge%20pdf&limit=1"`;

const RESPONSE = `{
  "data": {
    "query": "merge pdf",
    "tools": [
      {
        "id": "openvals-pdf",
        "name": "Merge and split PDFs",
        "url": "${absoluteUrl("/tools/pdf-pages")}",
        "category": "files",
        "category_name": "Files and PDFs",
        "description": "Join PDFs or keep only the pages you need",
        "note": null
      }
    ],
    "sources": [
      {
        "id": "openalex",
        "name": "OpenAlex",
        "status": "ok",
        "results": [{ "title": "…", "url": "…", "detail": "…" }]
      }
    ],
    "links": [
      {
        "id": "semantic-scholar",
        "name": "Semantic Scholar",
        "url": "https://www.semanticscholar.org/search?q=merge%20pdf"
      }
    ],
    "remaining": 99
  },
  "error": null
}`;

const PARAMETERS = [
  ["q", "What to search for, up to 200 characters. It can also be a DOI, a website or a terminal command. Required."],
  ["category", `Search one group only: ${CATEGORIES.map(({ id }) => id).join(", ")}.`],
  ["limit", "Results in each list, from 1 to 10. The default is 5."],
];

const FIELDS = [
  ["tools", "Tools from the directory that fit the search, best first."],
  ["sources", "Live results from inside the connected services."],
  ["links", "Other sites, with the search already filled in."],
  ["remaining", "Searches left on your key."],
];

const ERRORS = [
  ["400", "The search, category or limit isn't valid. You are not charged."],
  ["401", "The key is missing or wrong."],
  ["402", "The key has no searches left."],
  ["429", "Too many requests. Wait a minute."],
  ["503", "The service isn't available."],
];

export default function ToolsApiPage() {
  return (
    <ToolFrame
      title="Search API"
      lead="Add the Tools search to your own app. One request searches the directory and the connected services."
    >
      <section className={styles.access}>
        <div>
          <h2>Get access</h2>
          <p>The API is paid per search and needs a key. Tell us what you are building and we will set you up.</p>
        </div>
        <Link href="/contact" className={styles.button}>
          Contact us
        </Link>
      </section>

      <section className={tools.group}>
        <h2>Make a request</h2>
        <pre className={styles.code} tabIndex={0}>
          {REQUEST}
        </pre>
        <Rows rows={PARAMETERS} />
      </section>

      <section className={tools.group}>
        <h2>Read the answer</h2>
        <pre className={styles.code} tabIndex={0}>
          {RESPONSE}
        </pre>
        <Rows rows={FIELDS} />
      </section>

      <section className={tools.group}>
        <h2>Errors</h2>
        <p className={tools.empty}>
          When something goes wrong, <code>data</code> is null and <code>error</code> has a code and a message.
        </p>
        <Rows rows={ERRORS} />
      </section>
    </ToolFrame>
  );
}

function Rows({ rows }: { rows: string[][] }) {
  return (
    <dl className={styles.rows}>
      {rows.map(([name, text]) => (
        <div key={name}>
          <dt>
            <code>{name}</code>
          </dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}
