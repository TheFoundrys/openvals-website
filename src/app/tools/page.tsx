import { Suspense } from "react";
import Form from "next/form";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Search, type LucideIcon } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CATEGORIES, isCategoryId, OWN_TOOLS, searchTools, TOOLS, type CategoryId, type Tool } from "@/lib/tools/catalog";
import { readQuery } from "@/lib/tools/query";
import { searchLinks } from "@/lib/tools/searchLinks";
import { searchSources, SOURCES } from "@/lib/tools/sources";
import styles from "./tools.module.css";

const MAX_QUERY = 200;

type Props = { searchParams: Promise<{ q?: string | string[]; category?: string | string[] }> };

const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" };

const LIVE = new Set(SOURCES.map((source) => source.id));

/** Only the categories that have a tool */
const SHOWN_CATEGORIES = CATEGORIES.filter(({ id }) => [...OWN_TOOLS, ...TOOLS].some((tool) => tool.category === id));

const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value);

function href(query: string, category?: CategoryId) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category) params.set("category", category);
  return params.size > 0 ? `/tools?${params}` : "/tools";
}

export default async function ToolsPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = (first(params.q) ?? "").trim().slice(0, MAX_QUERY);
  const chosen = first(params.category);
  const category = isCategoryId(chosen) ? chosen : undefined;
  const { kind } = readQuery(query);
  const tools = searchTools(query, category);
  const hasSources = SOURCES.some((source) => source.kinds.includes(kind) && (!category || source.category === category));
  const links = searchLinks(query, category);

  return (
    <>
      <Header />
      <main className={styles.page}>
        <h1 className={styles.title}>Tools</h1>
        <p className={styles.lead}>
          {TOOLS.length + OWN_TOOLS.length} free tools in one search, with live results for papers, books and data breaches.
        </p>

        <Form action="/tools" className={styles.search} role="search">
          <Search size={20} aria-hidden="true" />
          <input
            key={query}
            type="search"
            name="q"
            defaultValue={query}
            maxLength={MAX_QUERY}
            placeholder="Try “merge pdf”, “climate change” or “github.com”"
            aria-label="Search tools"
            autoComplete="off"
          />
          {category && <input type="hidden" name="category" value={category} />}
          <button type="submit">Search</button>
        </Form>

        <nav className={styles.categories} aria-label="Categories">
          <Link href={href(query)} scroll={false} aria-current={category ? undefined : "page"}>
            All
          </Link>
          {SHOWN_CATEGORIES.map(({ id, name }) => (
            <Link key={id} href={href(query, id)} scroll={false} aria-current={category === id ? "page" : undefined}>
              {name}
            </Link>
          ))}
        </nav>

        {query ? (
          <>
            {/* Short answers from Wolfram|Alpha are off: it is a paid service */}
            {(tools.length > 0 || (!hasSources && links.length === 0)) && (
              <section className={styles.group}>
                <h2>{tools.length > 0 ? "Tools that can help" : "No tools match this search"}</h2>
                {tools.length > 0 ? (
                  <ToolGrid tools={tools} />
                ) : (
                  <p className={styles.empty}>Try fewer words, or search in all categories.</p>
                )}
              </section>
            )}
            {hasSources && (
              <Suspense key={`${query} ${category}`} fallback={<LiveLoading />}>
                <LiveResults query={query} category={category} />
              </Suspense>
            )}
            {links.length > 0 && (
              <section className={styles.group}>
                <h2>Search on these sites too</h2>
                <p className={styles.empty}>Each one opens with your search filled in.</p>
                <div className={styles.links}>
                  {links.map(({ tool, url }) => (
                    <a key={tool.id} href={url} {...NEW_TAB}>
                      {tool.name} <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          <div className={styles.group}>
            {/* The Free, Paid and Redirect groups are off while only the free tools are shown.
                To bring them back, map over ACCESS and filter with accessOf(tool) from the catalog. */}
            <ToolGrid tools={[...OWN_TOOLS, ...TOOLS].filter((tool) => !category || tool.category === category)} />
          </div>
        )}

        {/* The link to the paid search API (/tools/api) is off while only the free tools are shown */}
        <p className={styles.notice}>
          Apart from the tools marked OpenVals, these websites belong to other companies. Each has its own terms and privacy policy. OpenVals doesn&apos;t run or
          endorse them.
        </p>
      </main>
      <Footer />
    </>
  );
}

function ToolGrid({ tools }: { tools: Tool[] }) {
  return (
    <ul className={styles.grid}>
      {tools.map((tool) => (
        <li key={tool.id}>
          {tool.page ? (
            <Link href={tool.page} className={styles.tool}>
              <ToolCard tool={tool} Icon={ArrowRight} status="Use it here" />
            </Link>
          ) : (
            <a href={`https://${tool.domain}`} {...NEW_TAB} className={styles.tool}>
              <ToolCard tool={tool} Icon={ArrowUpRight} status={LIVE.has(tool.id) ? "Live results" : undefined} />
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

function ToolCard({ tool, Icon, status }: { tool: Tool; Icon: LucideIcon; status?: string }) {
  return (
    <>
      <span className={styles.toolName}>
        {tool.name} <Icon size={16} aria-hidden="true" />
      </span>
      <span className={styles.toolText}>{tool.text}</span>
      <span className={styles.toolSite}>
        {tool.own ? "OpenVals" : (tool.note ?? tool.domain)}
        {status && <span className={styles.status}>{status}</span>}
      </span>
    </>
  );
}

async function LiveResults({ query, category }: { query: string; category?: CategoryId }) {
  const sources = await searchSources(query, { category });
  const found = sources.filter((source) => source.results.length > 0);
  const failed = sources.filter((source) => !source.ok);

  return (
    <section className={styles.group}>
      <h2>Live results</h2>
      {found.length > 0 ? (
        <div className={styles.sources}>
          {found.map((source) => (
            <div key={source.id} className={styles.source}>
              <h3>{source.name}</h3>
              <ul>
                {source.results.map((result) => (
                  <li key={result.url}>
                    <a href={result.url} {...NEW_TAB}>
                      {result.title}
                    </a>
                    {result.detail && <span>{result.detail}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        failed.length === 0 && <p className={styles.empty}>Nothing found for “{query}”.</p>
      )}
      {failed.length > 0 && (
        <p className={styles.empty}>{failed.map((source) => source.name).join(", ")} didn&apos;t answer. Please try again soon.</p>
      )}
    </section>
  );
}

function LiveLoading() {
  return (
    <section className={styles.group} aria-busy="true">
      <h2>Live results</h2>
      <p className={styles.empty} role="status">
        Searching papers, books and more…
      </p>
    </section>
  );
}
