"use client";

/* Shared docs page skeleton for the OpenVals and AIxLence docs: sidebar links,
   page header with Copy page, "On this page" panel and previous/next links. */

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Copy, Check, List, X } from "lucide-react";

export const DOCS_LAYOUT_CSS = `
/* ── Colours ──
   Neutral greys, the same in both docs suites. They replace the bluer docs
   tokens in globals.css inside the docs pages only. */
.docsShell {
  --docs-bg: #ffffff;
  --docs-panel: #ffffff;
  --docs-bar: #f9f9f9;
  --docs-card: #ffffff;
  --docs-code-bg: #f7f7f7;
  --docs-hover: #f3f3f3;
  --docs-active: #ededed;
  --docs-heading: #181818;
  --docs-text: #303030;
  --docs-muted: #5d5d5d;
  --docs-border: #e6e6e6;
  --docs-border-soft: #ededed;
  --docs-zebra: #fafafa;
  --accent: #2563eb;
}

html.dark .docsShell {
  --docs-bg: #0b0f19;
  --docs-panel: #0b0f19;
  --docs-bar: #111520;
  --docs-card: #131824;
  --docs-code-bg: #151a26;
  --docs-hover: #1a202d;
  --docs-active: #242b39;
  --docs-heading: #f5f5f5;
  --docs-text: #d5d8de;
  --docs-muted: #a3a8b3;
  --docs-border: #262d3b;
  --docs-border-soft: #1f2532;
  --docs-zebra: #10141f;
  --accent: #2563eb;
}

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
  color: var(--docs-text);
  text-decoration: none;
  transition: background 0.15s ease;
}

.docsSideLink:hover {
  background: var(--docs-hover);
}

.docsSideLink.isActive {
  background: color-mix(in srgb, var(--accent-light) 10%, transparent);
  color: var(--accent-light);
  font-weight: 500;
}

.docsCrumbs {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 12px;
  font: var(--font-body);
  color: var(--docs-muted);
}

.docsCrumbs a {
  color: inherit;
  text-decoration: none;
}

.docsCrumbs a:hover,
.docsCrumbs span {
  color: var(--accent-light);
}

.docsTitleRow {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}

.docsMain {
  width: 100%;
  min-width: 0;
}

/* The page uses the full width, but long lines of text are hard to follow */
.docsArticle p,
.docsArticle li {
  max-width: 900px;
}

.docsPageActions {
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}

.docsActionBtn {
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

.docsActionBtn:hover {
  background: var(--docs-hover);
}

.docsActionBtn[aria-expanded="true"] {
  background: var(--docs-active);
}

.docsTocHead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  font: var(--font-heading-xsmall);
  color: var(--docs-heading);
}

.docsTocClose {
  display: inline-flex;
  padding: 6px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--docs-muted);
  cursor: pointer;
}

.docsTocClose:hover {
  background: var(--docs-hover);
  color: var(--docs-heading);
}

/* A thin line down the side, dark beside the heading being read */
.docsTocList {
  display: grid;
  box-shadow: inset 1px 0 0 var(--docs-border);
}

.docsTocLink {
  display: block;
  padding: 5px 0 5px 16px;
  border-left: 2px solid transparent;
  font: var(--font-body);
  color: var(--docs-muted);
  text-decoration: none;
  transition: color 0.15s ease;
}

.docsTocLink:hover {
  color: var(--docs-heading);
}

.docsTocLink.isActive {
  border-left-color: var(--accent-light);
  color: var(--accent-light);
  font-weight: 500;
}

.docsShell .docsMobileNavItem.isActive {
  border-color: var(--accent-fill);
  background: var(--accent-fill);
  color: #ffffff;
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
  border-color: var(--accent-light);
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
.docsShell .docsArticle .docsSubtitle,
.docsShell .docsArticle .docsLead,
.docsShell .docsArticle .docsTitleRow + p,
.docsShell .docsArticle .docsTitleRow + div {
  margin: 0 0 32px !important;
  color: var(--docs-muted) !important;
  font-size: var(--font-size-heading-medium) !important;
  font-weight: 400 !important;
  line-height: 1.5 !important;
}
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
.docsShell .docsArticle :not(pre) > code { padding: 2px 6px; border-radius: 6px; background: var(--docs-hover); color: var(--docs-heading); }
.docsShell .docsArticle strong { font-weight: 600 !important; }

/* Tables: one rounded box with a quiet header row */
.docsShell .docsArticle .docsTableWrap { border: 1px solid var(--docs-border) !important; border-radius: 10px !important; }
.docsShell .docsArticle .docsTableWrap tr { background: none !important; }
.docsShell .docsArticle .docsTableWrap thead tr { background: var(--docs-bar) !important; }
.docsShell .docsArticle .docsTableWrap th,
.docsShell .docsArticle .docsTableWrap td { padding: 14px 20px !important; }
.docsShell .docsArticle .docsTableWrap tbody tr:last-child td { border-bottom: 0 !important; }
.docsShell .docsArticle .docsTableWrap td:first-child { color: var(--docs-heading) !important; }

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
  .docsShell .docsSidebar {
    border-right: 0 !important;
  }

  .docsPageWrap {
    grid-template-columns: minmax(0, 1fr) !important;
  }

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

/* "On this page" is opened from the button beside the title */
@media (min-width: 1101px) {
  .docsPageWrap.hasToc {
    grid-template-columns: minmax(0, 1fr) 220px !important;
  }
}

/* Section tabs sit in the middle of the bar, the docs switcher at its start */
@media (min-width: 1101px) {
  .docsGlobalHeaderRow2 {
    display: grid !important;
    grid-template-columns: minmax(max-content, 1fr) minmax(0, auto) minmax(0, 1fr);
  }
}

@media (max-width: 1100px) {
  .docsPageWrap {
    grid-template-columns: minmax(0, 1fr) !important;
  }

  .docsToc,
  .docsTocToggle {
    display: none !important;
  }
}

@media (max-width: 640px) {
  .docsPageActions {
    display: none;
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

/** Keeps the current page's links in view: in the sidebar, the section tabs and the phone page list. */
export function useSidebarActiveInView(pageKey: string) {
  useEffect(() => {
    for (const bar of document.querySelectorAll<HTMLElement>(".docsTabsWrap, .docsMobileNav")) {
      const current = bar.querySelector<HTMLElement>("[aria-current]");
      if (!current) continue;
      const box = current.getBoundingClientRect();
      const barBox = bar.getBoundingClientRect();
      if (box.left < barBox.left || box.right > barBox.right) bar.scrollLeft += box.left - barBox.left - 20;
    }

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

const TOC_KEY = "openvals-docs-toc";
const TOC_CHANGED = "openvals-docs-toc";
const watchToc = (listener: () => void) => {
  window.addEventListener(TOC_CHANGED, listener);
  return () => window.removeEventListener(TOC_CHANGED, listener);
};
let tocOpen: boolean | null = null;
function readToc() {
  if (tocOpen === null) {
    try {
      tocOpen = localStorage.getItem(TOC_KEY) === "open";
    } catch {
      tocOpen = false;
    }
  }
  return tocOpen;
}
function setToc(open: boolean) {
  tocOpen = open;
  try {
    localStorage.setItem(TOC_KEY, open ? "open" : "closed");
  } catch {
    // Storage blocked: the choice lasts until the page is reloaded
  }
  window.dispatchEvent(new Event(TOC_CHANGED));
}

/** Whether "On this page" is open. Closed until the reader opens it, then remembered. */
export function useTocOpen() {
  return useSyncExternalStore(watchToc, readToc, () => false);
}

/** The buttons beside the page title */
export function DocsPageActions({ articleRef, hasToc }: { articleRef: RefObject<HTMLElement | null>; hasToc: boolean }) {
  const open = useTocOpen();
  return (
    <div className="docsPageActions">
      {hasToc && (
        <button type="button" className="docsActionBtn docsTocToggle" aria-expanded={open} onClick={() => setToc(!open)}>
          <List size={14} aria-hidden="true" />
          On this page
        </button>
      )}
      <CopyPageButton articleRef={articleRef} />
    </div>
  );
}

function CopyPageButton({ articleRef }: { articleRef: RefObject<HTMLElement | null> }) {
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
    <button type="button" className="docsActionBtn" onClick={copyPage} aria-live="polite">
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

export function DocsToc({
  items,
  activeId,
}: {
  items: { id: string; label: string }[];
  activeId: string | null;
}) {
  return (
    <aside className="docsToc" aria-label="On this page" style={{ position: "sticky", top: "40px" }}>
      <div className="docsTocHead">
        On this page
        <button type="button" className="docsTocClose" aria-label="Hide on this page" onClick={() => setToc(false)}>
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      <nav className="docsTocList">
        {items.map((item) => (
          <a key={item.id} href={`#${item.id}`} className={`docsTocLink${activeId === item.id ? " isActive" : ""}`}>
            {item.label}
          </a>
        ))}
      </nav>
    </aside>
  );
}
