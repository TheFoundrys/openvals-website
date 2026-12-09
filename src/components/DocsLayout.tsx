"use client";

/* Shared docs page skeleton for the OpenVals and AIxLence docs: sidebar links,
   page header with Copy page, "On this page" panel and previous/next links. */

import { useEffect, useState, type RefObject } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Copy, Check, AlignLeft } from "lucide-react";

export const DOCS_LAYOUT_CSS = `
/* ── Layout skeleton (sidebar, page header, contents panel, pager) ── */
.docsSideHeading {
  padding: 0 12px;
  margin-bottom: 8px;
  font: var(--font-heading-xsmall);
  color: var(--docs-heading);
}

.docsSideLink {
  display: block;
  padding: 7px 12px;
  border-radius: 8px;
  font: var(--font-body);
  font-weight: 500;
  color: var(--docs-muted);
  text-decoration: none;
  transition: background 0.15s ease, color 0.15s ease;
}

.docsSideLink:hover {
  background: var(--docs-code-bg);
  color: var(--docs-heading);
}

.docsSideLink.isActive {
  background: rgba(59, 130, 246, 0.1);
  color: #2563eb;
  font-weight: 600;
}

html.dark .docsSideLink.isActive {
  background: rgba(59, 130, 246, 0.16);
  color: #93c5fd;
}

.docsEyebrow {
  margin-bottom: 10px;
  font: var(--font-body);
  font-weight: 600;
  color: #2563eb;
}

html.dark .docsEyebrow {
  color: #93c5fd;
}

.docsTitleRow {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 32px;
}

.docsCopyPage {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  margin-top: 6px;
  padding: 0 12px;
  border: 1px solid var(--docs-border);
  border-radius: 8px;
  background: transparent;
  color: var(--docs-heading);
  font: var(--font-body);
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease;
}

.docsCopyPage:hover {
  background: var(--docs-code-bg);
}

.docsTocTitle {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  font: var(--font-heading-xsmall);
  color: var(--docs-heading);
}

.docsTocLink {
  display: block;
  padding: 4px 0;
  font: var(--font-body);
  color: var(--docs-muted);
  text-decoration: none;
  transition: color 0.15s ease;
}

.docsTocLink:hover {
  color: var(--docs-heading);
}

.docsTocLink.isActive {
  color: #2563eb;
  font-weight: 500;
}

html.dark .docsTocLink.isActive {
  color: #93c5fd;
}

.docsPager {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 56px;
  padding-top: 28px;
  border-top: 1px solid var(--docs-border);
}

.docsPagerLink {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 16px;
  border: 1px solid var(--docs-border);
  border-radius: 10px;
  text-decoration: none;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.docsPagerLink:hover {
  border-color: #3b82f6;
  background: var(--docs-code-bg);
}

.docsPagerLink.isNext {
  text-align: right;
  align-items: flex-end;
}

.docsPagerHint {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font: var(--font-body-small);
  color: var(--docs-muted);
}

.docsPagerTitle {
  font: var(--font-heading-small);
  color: var(--docs-heading);
}

/* ── Type scale (both docs suites) ──
   Uses the site typography tokens in globals.css (Atlassian scale; rules in
   docs/typography.md). Scoped under .docsShell + !important so it wins over
   older per-page inline sizes. Do not add raw sizes here. */
/* Base size for anything that doesn't set its own: Body L (16/24), not the
   site's older fluid 16–18px body size. */
.docsShell { font: var(--font-body-large); }

.docsShell .docsArticle .docsTitle { font: var(--font-heading-xxlarge) !important; letter-spacing: -0.01em !important; }
.docsShell .docsArticle h2 { font: var(--font-heading-large) !important; margin: 40px 0 12px !important; }
.docsShell .docsArticle h3 { font: var(--font-heading-medium) !important; margin: 28px 0 8px !important; }
.docsShell .docsArticle h4 { font: var(--font-heading-small) !important; }
.docsShell .docsArticle p,
.docsShell .docsArticle li { font: var(--font-body-large) !important; }
.docsShell .docsArticle .docsSubtitle { font: var(--font-body-large) !important; }
.docsShell .docsArticle th { font: var(--font-heading-xsmall) !important; }
.docsShell .docsArticle td { font: var(--font-body) !important; }
.docsShell .docsArticle td strong,
.docsShell .docsArticle td b { font-weight: 600 !important; }
.docsShell .docsArticle .docsCallout { font: var(--font-body) !important; }
.docsShell .docsArticle .docsCalloutTitle { font: var(--font-heading-xsmall) !important; }
.docsShell .docsArticle .docsLabel { font: var(--font-heading-small) !important; }
.docsShell .docsArticle pre,
.docsShell .docsArticle pre code { font: var(--font-code) !important; }
.docsShell .docsArticle :not(pre) > code { font-family: var(--font-mono) !important; font-size: var(--font-code-inline-size) !important; }
.docsShell .docsArticle strong { font-weight: 600 !important; }

@media (max-width: 640px) {
  .docsShell .docsArticle .docsTitle { font: var(--font-heading-xlarge) !important; }
}

/* Line the docs up with the site header and footer: same 1440px max width
   and side padding (--container-padding). The gutter is the space from the
   window edge to where the header's logo starts. */
.docsShell {
  --docs-gutter: max(var(--container-padding), calc((100vw - var(--layout-max-width)) / 2 + var(--container-padding)));
}

@media (min-width: 861px) {
  .docsGlobalHeaderRow2 {
    padding-left: var(--docs-gutter) !important;
    padding-right: var(--docs-gutter) !important;
  }

  .docsBodyGrid {
    grid-template-columns: calc(var(--docs-gutter) + 264px) minmax(0, 1fr) !important;
  }

  .docsSidebar {
    padding-left: var(--docs-gutter) !important;
    padding-right: 16px !important;
  }

  .docsPageWrap {
    max-width: none !important;
    margin: 0 !important;
    padding-left: 48px !important;
    padding-right: var(--docs-gutter) !important;
  }
}

/* Small screens: the same side padding as the site header. */
@media (max-width: 860px) {
  .docsShell .docsGlobalHeaderRow2,
  .docsShell .docsMobileNav {
    padding-left: var(--container-padding) !important;
    padding-right: var(--container-padding) !important;
  }

  .docsShell .docsPageWrap {
    padding-left: var(--container-padding) !important;
    padding-right: var(--container-padding) !important;
  }
}

@media (max-width: 1100px) {
  .docsPageWrap {
    grid-template-columns: minmax(0, 1fr) !important;
  }

  .docsToc {
    display: none !important;
  }
}

@media (max-width: 640px) {
  .docsTitleRow {
    flex-direction: column;
    gap: 12px;
  }

  .docsCopyPage {
    margin-top: 0;
  }

  .docsPager {
    grid-template-columns: 1fr;
  }
}
`;

/** "1. Start here" → "Start here" */
export function sectionLabel(title: string) {
  return title.replace(/^\d+\.\s*/, "");
}

/** Highlights the heading being read inside the scrolling content area. */
export function useActiveHeading(contentRef: RefObject<HTMLElement | null>, ids: string[], pageKey: string) {
  const [active, setActive] = useState<string | null>(null);
  const idsKey = ids.join("|");

  useEffect(() => {
    const scroller = contentRef.current;
    if (!scroller) return;
    const list = idsKey ? idsKey.split("|") : [];
    const update = () => {
      const top = scroller.getBoundingClientRect().top + 96;
      let current: string | null = list[0] ?? null;
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= top) current = id;
      }
      if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4) current = list[list.length - 1] ?? current;
      setActive(current);
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    return () => scroller.removeEventListener("scroll", update);
  }, [contentRef, idsKey, pageKey]);

  return active;
}

/** Keeps the current page's sidebar link in view (e.g. pages near the bottom). */
export function useSidebarActiveInView(pageKey: string) {
  useEffect(() => {
    const link = document.querySelector<HTMLElement>(".docsSidebar .docsSideLink.isActive");
    const sidebar = link?.closest<HTMLElement>(".docsSidebar");
    if (!link || !sidebar) return;
    const linkBox = link.getBoundingClientRect();
    const sideBox = sidebar.getBoundingClientRect();
    if (linkBox.top < sideBox.top || linkBox.bottom > sideBox.bottom) {
      sidebar.scrollTop += linkBox.top - sideBox.top - sideBox.height / 3;
    }
  }, [pageKey]);
}

export function CopyPageButton({ articleRef }: { articleRef: RefObject<HTMLElement | null> }) {
  const [copied, setCopied] = useState(false);

  async function copyPage() {
    const text = articleRef.current?.innerText;
    if (!text) return;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // Clipboard API blocked (no permission or not focused): fall back to a hidden textarea.
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      ok = document.execCommand("copy");
      area.remove();
    }
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <button type="button" className="docsCopyPage" onClick={copyPage} aria-live="polite">
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? "Copied" : "Copy page"}
    </button>
  );
}

type PagerLink = { href: string; label: string } | null;

export function DocsPager({ prev, next }: { prev: PagerLink; next: PagerLink }) {
  if (!prev && !next) return null;
  return (
    <nav className="docsPager" aria-label="Previous and next page">
      {prev ? (
        <Link href={prev.href} className="docsPagerLink">
          <span className="docsPagerHint"><ArrowLeft size={13} /> Previous</span>
          <span className="docsPagerTitle">{prev.label}</span>
        </Link>
      ) : <span />}
      {next ? (
        <Link href={next.href} className="docsPagerLink isNext">
          <span className="docsPagerHint">Next <ArrowRight size={13} /></span>
          <span className="docsPagerTitle">{next.label}</span>
        </Link>
      ) : <span />}
    </nav>
  );
}

export function DocsToc({ items, activeId }: { items: { id: string; label: string }[]; activeId: string | null }) {
  return (
    <aside className="docsToc" aria-label="On this page" style={{ position: "sticky", top: "24px", paddingTop: "4px" }}>
      {items.length > 0 && (
        <>
          <div className="docsTocTitle">
            <AlignLeft size={14} /> On this page
          </div>
          <nav style={{ display: "grid", gap: "2px" }}>
            {items.map((item) => (
              <a key={item.id} href={`#${item.id}`} className={`docsTocLink${activeId === item.id ? " isActive" : ""}`}>
                {item.label}
              </a>
            ))}
          </nav>
        </>
      )}
    </aside>
  );
}
