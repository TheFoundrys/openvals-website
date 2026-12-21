"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { TOPICS } from "./docsTopics";
import styles from "./docs.module.css";

export default function DocsPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const results = TOPICS.map((topic) => ({
    ...topic,
    guides: topic.guides.filter((g) => (q || !g.searchOnly) && `${g.title} ${g.description} ${topic.name}`.toLowerCase().includes(q)),
  })).filter((topic) => topic.guides.length > 0);
  const found = results.flatMap((topic) => topic.guides);
  const total = found.length;
  /** What Enter opens: a guide named that, before one that only mentions it */
  const best = found.find((g) => g.title.toLowerCase().includes(q)) ?? found[0];

  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.shell}>
          <h1 className={styles.title}>Documentation</h1>
          <form
            className={styles.search}
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              if (q && best) router.push(best.href);
            }}
          >
            <Search size={18} aria-hidden="true" />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search the docs"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search the docs"
            />
            {query && (
              <button type="button" className={styles.clear} onClick={() => setQuery("")} aria-label="Clear search">
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </form>

          <p className={styles.status} role="status">
            {q && (total ? `${total} ${total === 1 ? "guide" : "guides"} for “${query.trim()}”` : `No guides for “${query.trim()}”.`)}
            {total === 0 && (
              <button type="button" className={styles.reset} onClick={() => setQuery("")}>
                Show every guide
              </button>
            )}
          </p>

          <div className={styles.topics}>
            {results.map((topic) => (
              <section key={topic.id} className={styles.topic} data-wide={(!q && topic.guides.length > 3) || undefined}>
                <h2 className={styles.name}>{topic.name}</h2>
                <ul className={styles.guides}>
                  {topic.guides.map((guide) => (
                    <li key={guide.id}>
                      <Link href={guide.href} className={styles.guide}>
                        {guide.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
