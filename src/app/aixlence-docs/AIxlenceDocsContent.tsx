"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, ChevronRight, Database, Info, Layers, LockKeyhole, Network, Search, ShieldCheck, Users, X, type LucideIcon } from "lucide-react";
import { DOCS_LAYOUT_CSS, DocsPageActions, DocsPager, DocsToc, useActiveHeading, useSidebarActiveInView, useTocOpen } from "@/components/DocsLayout";
import DocsGlobalHeader from "@/components/DocsGlobalHeader";
import { DocsTabItem } from "@/components/DocsTopNavTabs";
import { DocsTable, H2, Paragraph } from "../openvals-docs/DocBlocks";
import AIxlenceDocsHome from "./AIxlenceDocsHome";
import type { Block } from "./aixlenceDocsPages";
import {
  type AIxlenceDocsPageId,
  aixlenceNavSections,
  aixlencePage,
  aixlencePageIds,
  aixlencePagePath,
  aixlenceSection,
  anchor,
  searchAIxlenceDocs,
} from "./aixlenceDocsData";
import styles from "./aixlenceDocs.module.css";

/** Turns **bold** and [links](/path) into elements */
function rich(text: string): ReactNode {
  if (text === "Available" || text === "Upcoming") {
    return <span className={`${styles.status} ${text === "Available" ? styles.available : ""}`}>{text}</span>;
  }
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!link) return part;
    return (
      <Link key={i} href={link[2]} className={styles.link}>
        {link[1]}
      </Link>
    );
  });
}

/** Opens the question a link points to */
function openLinkedQuestion() {
  const target = document.getElementById(window.location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
}

/** In the order of the pillars on the six pillars page */
const PILLAR_ICONS: LucideIcon[] = [Layers, Network, Database, LockKeyhole, ShieldCheck, Users];

function DocBlock({ block }: { block: Block }) {
  switch (block.type) {
    case "h2":
      return <H2>{block.text}</H2>;
    case "p":
      return <Paragraph>{rich(block.text)}</Paragraph>;
    case "list":
      return (
        <ul className={`docsList ${styles.list}`}>
          {block.items.map((item) => (
            <li key={item}>{rich(item)}</li>
          ))}
        </ul>
      );
    case "steps":
      return (
        <ol className={`docsList ${styles.steps}`}>
          {block.items.map((item) => (
            <li key={item}>{rich(item)}</li>
          ))}
        </ol>
      );
    case "table":
      return (
        <DocsTable
          headers={block.headers}
          rows={block.rows.map((row) => row.map((cell, i) => (i === 0 ? <strong key={i}>{rich(cell)}</strong> : rich(cell))))}
        />
      );
    case "note":
      return (
        <div className={`docsCallout ${styles.note}`}>
          <Info size={18} aria-hidden="true" />
          <div>
            <div className="docsCalloutTitle">{block.title}</div>
            {rich(block.text)}
          </div>
        </div>
      );
    case "pillars":
      return (
        <ul className={styles.pillars}>
          {block.items.map((item, i) => {
            const Icon = PILLAR_ICONS[i];
            return (
              <li key={item.name}>
                <span className={styles.icon}>
                  <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3>{item.name}</h3>
                <p>{item.text}</p>
                <p className={styles.sign}>
                  <span>A sign it needs work</span>
                  {item.sign}
                </p>
              </li>
            );
          })}
        </ul>
      );
    case "levels":
      return (
        <ol className={styles.levels}>
          {block.items.map((item, i) => (
            <li key={item.name}>
              <span className={styles.bars} aria-hidden="true">
                {block.items.map((_, bar) => (
                  <span key={bar} data-on={bar <= i || undefined} />
                ))}
              </span>
              <h3>
                {i + 1}. {item.name}
              </h3>
              <p>{item.text}</p>
              <p className={styles.evidence}>{item.evidence}</p>
            </li>
          ))}
        </ol>
      );
    case "timeline":
      return (
        <ol className={styles.timeline}>
          {block.items.map((item) => (
            <li key={item.name}>
              <span className={styles.when}>{item.when}</span>
              <h3>{item.name}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
      );
    case "faq":
      return (
        <div className={styles.faq}>
          {block.items.map((item, i) => (
            <details key={item.q} id={anchor(item.q)} open={i === 0}>
              <summary>
                <h2>{item.q}</h2>
                <ChevronDown size={18} aria-hidden="true" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      );
    case "image":
      return (
        <div className={styles.frame}>
          <Image
            src={block.src}
            alt={block.alt}
            width={block.width}
            height={block.height}
            sizes="(min-width: 861px) 70vw, 100vw"
            priority
          />
        </div>
      );
  }
}

function DocsSearchBox({ query, onChange, onSubmit }: { query: string; onChange: (value: string) => void; onSubmit: () => void }) {
  return (
    <form
      role="search"
      className={styles.search}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <Search size={16} aria-hidden="true" />
      <input
        type="text"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onChange("")}
        placeholder="Search these docs"
        aria-label="Search the AIxLence docs"
      />
      {query && (
        <button type="button" onClick={() => onChange("")} aria-label="Clear search">
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </form>
  );
}

export function AIxlenceDocsContent({ pageId = "overview" }: { pageId?: AIxlenceDocsPageId }) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const page = aixlencePage(pageId);
  const isHome = pageId === "overview";
  const section = aixlenceSection(pageId);
  const contentRef = useRef<HTMLElement>(null);
  const articleRef = useRef<HTMLElement>(null);

  const headings = isHome ? [] : page.blocks.flatMap((b) => (b.type === "h2" ? [{ id: anchor(b.text), label: b.text }] : []));
  const activeHeading = useActiveHeading(contentRef, headings.map((h) => h.id), pageId);
  useSidebarActiveInView(pageId);
  const showToc = useTocOpen() && headings.length > 0;

  useEffect(openLinkedQuestion, [pageId]);

  const searching = query.trim() !== "";
  const results = searchAIxlenceDocs(query);
  const closeMenu = () => {
    setMobileMenuOpen(false);
    setQuery("");
    // A result on the page already open doesn't change pageId
    window.setTimeout(openLinkedQuestion, 100);
  };

  // Previous / next page, in sidebar order
  const index = aixlencePageIds.indexOf(pageId);
  const pagerLink = (id?: AIxlenceDocsPageId) => (id ? { href: aixlencePagePath(id), label: aixlencePage(id).label } : null);

  const tabs: DocsTabItem[] = aixlenceNavSections.map(({ title, tab, items }) => ({
    id: anchor(title),
    label: tab ?? title,
    href: aixlencePagePath(items[0]),
    active: title === section,
  }));

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
            html, body {
              background: var(--docs-bg) !important;
              color-scheme: light dark;
              margin: 0 !important;
              padding: 0 !important;
              height: 100% !important;
              overflow: hidden !important;
            }

            .docsShell {
              height: 100vh;
              height: 100dvh;
              max-height: 100vh;
              max-height: 100dvh;
              overflow: hidden;
            }

            .docsShell * {
              box-sizing: border-box;
            }

            ${DOCS_LAYOUT_CSS}

            .docsBodyGrid {
              flex: 1;
              min-height: 0;
              height: calc(100vh - 96px);
              height: calc(100dvh - 96px);
              overflow: hidden;
            }

            .docsSidebar {
              height: 100% !important;
              overflow-y: auto !important;
              position: relative !important;
              top: 0 !important;
              scrollbar-width: thin;
              scrollbar-color: var(--docs-border) transparent;
            }

            .docsSidebar::-webkit-scrollbar {
              width: 5px;
            }

            .docsSidebar::-webkit-scrollbar-thumb {
              background: var(--docs-border);
              border-radius: 4px;
            }

            .docsSidebar::-webkit-scrollbar-track {
              background: transparent;
            }

            .docsContent {
              height: 100% !important;
              overflow-y: auto !important;
              scrollbar-width: thin;
              scrollbar-color: var(--docs-border) transparent;
              scroll-behavior: smooth;
              -webkit-overflow-scrolling: touch;
            }

            .docsContent::-webkit-scrollbar {
              width: 8px;
            }

            .docsContent::-webkit-scrollbar-thumb {
              background: var(--docs-border);
              border-radius: 4px;
            }

            .docsContent::-webkit-scrollbar-track {
              background: transparent;
            }

            .docsMobileNav {
              display: none;
            }

            /* Seven tabs: closer together so they all fit */
            @media (min-width: 861px) and (max-width: 1100px) {
              .docsTabsWrap nav {
                gap: 14px !important;
              }
            }

            .docsMobileMenuBtn {
              display: none !important;
            }

            .docsMobileBackdrop {
              display: none;
            }

            @media (max-width: 860px) {
              .docsBodyGrid {
                grid-template-columns: minmax(0, 1fr) !important;
                height: calc(100vh - 96px) !important;
                height: calc(100dvh - 96px) !important;
              }

              .docsMobileMenuBtn {
                display: inline-flex !important;
              }

              .docsMobileBackdrop {
                display: block;
              }

              .docsSidebar {
                display: none !important;
                position: fixed !important;
                top: 118px !important; /* below the site header (70px) and docs bar (48px) */
                left: 0 !important;
                bottom: 0 !important;
                width: min(86vw, 320px) !important;
                z-index: 45 !important;
                background: var(--docs-panel) !important;
                box-shadow: 12px 0 40px rgba(15, 23, 42, 0.2);
              }

              .docsSidebar.isOpen {
                display: block !important;
              }

              @media (max-width: 767px) {
                .docsSidebar {
                  top: 108px !important; /* the site header is 60px tall here */
                }
              }

              .docsGlobalHeaderRow1,
              .docsGlobalHeaderRow2 {
                padding: 0 16px !important;
              }

              .docsMobileNav {
                display: flex;
                gap: 8px;
                overflow-x: auto;
                padding: 10px 16px;
                position: sticky;
                top: 0;
                z-index: 20;
                background: var(--docs-header);
                border-bottom: 1px solid var(--docs-border-soft);
                backdrop-filter: blur(12px);
                scrollbar-width: none;
                -webkit-overflow-scrolling: touch;
              }

              .docsMobileNav::-webkit-scrollbar {
                display: none;
              }

              .docsMobileNavItem {
                flex: 0 0 auto;
                padding: 7px 12px;
                border: 1px solid var(--docs-border);
                border-radius: 999px;
                background: var(--docs-card);
                color: var(--docs-muted);
                font-size: var(--font-size-body-medium);
                font-weight: 500;
                line-height: 1;
                text-decoration: none;
                white-space: nowrap;
                transition: all 0.15s ease;
              }

              .docsMobileNavItem:hover {
                color: var(--docs-heading);
                border-color: var(--docs-border-strong);
              }


              .docsPageWrap {
                width: 100% !important;
                max-width: none !important;
                margin: 0 !important;
                padding: 30px 20px 80px !important;
              }

              .docsTitle {
                font-size: var(--font-size-heading-xlarge) !important;
              }
            }

            @media (max-width: 380px) {
              .docsGlobalHeaderRow1,
              .docsGlobalHeaderRow2 {
                padding: 0 12px !important;
              }

              .docsPageWrap {
                padding-left: 14px !important;
                padding-right: 14px !important;
              }
            }
          `,
        }}
      />

      <div
        className="docsShell"
        style={{
          height: "100vh",
          maxHeight: "100dvh",
          width: "100%",
          background: "var(--docs-bg)",
          color: "var(--docs-text)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          colorScheme: "light dark",
        }}
      >
        <DocsGlobalHeader
          currentSuite="aixlence"
          tabs={tabs}
          isMobileMenuOpen={mobileMenuOpen}
          onToggleMobileMenu={() => setMobileMenuOpen((open) => !open)}
        />

        {/* MAIN BODY GRID: Sidebar + Content */}
        <div className="docsBodyGrid" style={{ display: "grid", gridTemplateColumns: "288px minmax(0, 1fr)", flex: 1, minHeight: 0, height: "calc(100vh - 96px)", overflow: "hidden" }}>
          {mobileMenuOpen && (
            <button
              type="button"
              aria-label="Close docs menu"
              className="docsMobileBackdrop"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 40,
                border: "none",
                background: "rgba(15, 23, 42, 0.45)",
                cursor: "pointer",
              }}
            />
          )}
          {/* SIDEBAR */}
          <aside
            className={`docsSidebar${mobileMenuOpen ? " isOpen" : ""}`}
            style={{
              height: "100%",
              overflowY: "auto",
              borderRight: "1px solid var(--docs-border)",
              padding: "24px 16px 40px",
              background: "var(--docs-panel)",
            }}
          >

          <div className={styles.searchBar}>
            <DocsSearchBox
              query={query}
              onChange={setQuery}
              onSubmit={() => {
                if (results[0]) {
                  router.push(results[0].href);
                  closeMenu();
                }
              }}
            />
          </div>

          {searching ? (
            <div>
              <p className={styles.count} role="status">
                {results.length === 0 ? `Nothing found for “${query.trim()}”.` : `${results.length} ${results.length === 1 ? "page" : "pages"} found`}
              </p>
              <ul className={styles.results}>
                {results.map((result) => (
                  <li key={result.id}>
                    <Link href={result.href} onClick={closeMenu} className={`docsSideLink ${styles.result}`}>
                      {result.label}
                      <span>{result.context}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <nav aria-label="AIxLence docs" style={{ display: "grid", gap: "24px" }}>
              {aixlenceNavSections.map(({ title, items }) => (
                <div key={title}>
                  <div className="docsSideHeading">{title}</div>
                  <div style={{ display: "grid", gap: "2px" }}>
                    {items.map((id) => (
                      <Link
                        key={id}
                        href={aixlencePagePath(id)}
                        onClick={() => setMobileMenuOpen(false)}
                        aria-current={id === pageId ? "page" : undefined}
                        className={`docsSideLink${id === pageId ? " isActive" : ""}`}
                      >
                        {aixlencePage(id).label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </nav>
          )}

          {/* Footer quick links */}
          <div
            style={{
              borderTop: "1px solid var(--docs-border)",
              marginTop: "36px",
              padding: "20px 12px 0",
              display: "grid",
              gap: "12px",
            }}
          >
            <Link
              href="/openvals-docs"
              style={{
                color: "var(--docs-muted)",
                fontSize: "var(--font-size-body-medium)",
                textDecoration: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              OpenVals Docs <ArrowRight size={14} />
            </Link>
            <Link
              href="/aixlence"
              style={{
                color: "var(--docs-muted)",
                fontSize: "var(--font-size-body-medium)",
                textDecoration: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              AIxLence product page <ArrowRight size={14} />
            </Link>
          </div>
        </aside>

        {/* CONTENT AREA */}
        <section
          key={pageId}
          ref={contentRef}
          className="docsContent"
          style={{
            height: "100%",
            overflowY: "auto",
            minWidth: 0,
            padding: "0 0 96px 0",
            background: "var(--docs-bg)",
            WebkitOverflowScrolling: "touch",
          }}
        >
          {/* Mobile Tab Scroll Bar */}
          <nav className="docsMobileNav" aria-label="AIxLence Docs Navigation">
            {aixlencePageIds.map((id) => (
              <Link
                key={id}
                href={aixlencePagePath(id)}
                className={`docsMobileNavItem${id === pageId ? " isActive" : ""}`}
                aria-current={id === pageId ? "page" : undefined}
              >
                {aixlencePage(id).label}
              </Link>
            ))}
          </nav>

          {/* Page: article + "On this page" */}
          <div className={`docsPageWrap${showToc ? " hasToc" : ""}`} style={{ maxWidth: "1180px", margin: "0 auto", padding: "40px 48px 96px", display: "grid", gridTemplateColumns: "minmax(0, 1fr) 240px", gap: "56px", alignItems: "start" }}>
            <div className="docsMain">
              <article ref={articleRef} className="docsArticle" style={{ minWidth: 0 }}>
                {!isHome && (
                  <nav className="docsCrumbs" aria-label="Breadcrumb">
                    <Link href="/aixlence-docs">AIxLence Docs</Link>
                    <ChevronRight size={14} aria-hidden="true" />
                    <span>{section}</span>
                  </nav>
                )}
                <div className="docsTitleRow">
                  <h1 className="docsTitle" style={{ margin: 0, color: "var(--docs-heading)" }}>
                    {page.title}
                  </h1>
                  {!isHome && <DocsPageActions articleRef={articleRef} hasToc={headings.length > 0} />}
                </div>
                <p className="docsLead">{page.lead}</p>
                {isHome ? <AIxlenceDocsHome /> : page.blocks.map((block, i) => <DocBlock key={i} block={block} />)}
              </article>

              <DocsPager prev={pagerLink(aixlencePageIds[index - 1])} next={pagerLink(aixlencePageIds[index + 1])} />
            </div>

            {showToc && <DocsToc items={headings} activeId={activeHeading} />}
          </div>
        </section>
      </div>
    </div>
    </>
  );
}

