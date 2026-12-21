"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Search,
  ArrowRight,
  Check,
} from "lucide-react";
import { GITHUB_REPO_URL } from "@/lib/githubRepo";
import AccountMenu, { MobileAccount } from "./AccountMenu";
import { GithubIcon } from "./BrandIcons";
import GithubStats, { githubLabel, useGithubStats } from "./GithubStats";
import Logo from "./Logo";
import MoreMenu, { COMMUNITY_LINKS } from "./MoreMenu";
import styles from "./ui.module.css";

const QUICK_SEARCH_LINKS = [
  { name: "Models", category: "Explore", href: "/models", desc: "117+ validated models & benchmarks" },
  { name: "Datasets", category: "Explore", href: "/datasets", desc: "Domain-specific AI datasets" },
  { name: "Daily Papers", category: "Explore", href: "/papers", desc: "Research notes & briefs by date" },
  { name: "Spaces", category: "Explore", href: "/spaces", desc: "Interactive validation spaces" },
  { name: "Tools", category: "Explore", href: "/tools", desc: "50 useful websites in one search" },
  { name: "AIxLence", category: "Solutions", href: "/aixlence", desc: "Evaluation & benchmarking engine" },
  { name: "OpenLxM", category: "Solutions", href: "/openlxm", desc: "Autonomous agent evaluation" },
  { name: "RedShield", category: "Solutions", href: "/redshield", desc: "AI red teaming & security defense" },
  { name: "Book a Demo", category: "Demo", href: "/book-a-demo", desc: "Schedule a 30-minute technical walkthrough" },
  { name: "Pricing", category: "General", href: "/pricing", desc: "Enterprise & developer tiers" },
  { name: "Community", category: "General", href: "/community", desc: "Join the OpenVals Slack community" },
  { name: "OpenVals Docs", category: "Documentation", href: "/openvals-docs", desc: "Trust infrastructure, DRS & API references" },
  { name: "AIxLence Docs", category: "Documentation", href: "/aixlence-docs", desc: "Enterprise AI readiness & capability diagnostics" },
  { name: "Research & Blog", category: "Insights", href: "/blog", desc: "Technical papers & security briefs" },
];

const POPULAR_MODELS = [
  { name: "Llama 3.2", category: "Model", href: "/models?search=Llama" },
  { name: "DeepSeek R1", category: "Model", href: "/models?search=DeepSeek" },
  { name: "Granite 3.2", category: "Model", href: "/models?search=Granite" },
  { name: "Gemma 3", category: "Model", href: "/models?search=Gemma" },
  { name: "Mistral Nemo", category: "Model", href: "/models?search=Mistral" },
  { name: "Qwen 2.5", category: "Model", href: "/models?search=Qwen" },
];

export default function Header() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const pathname = usePathname();
  const githubStats = useGithubStats();

  useEffect(() => {
    setOpenDropdown(null);
    setIsMenuOpen(false);
    setIsSearchOpen(false);
  }, [pathname]);

  // Lock background scroll when mobile menu is open
  useEffect(() => {
    if (isMenuOpen) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [isMenuOpen]);

  // Global keyboard shortcut for search (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchOpen(true);
      }
      if (e.key === "Escape") {
        setIsSearchOpen(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Click outside to close search dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/models?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      searchInputRef.current?.blur();
    }
  };

  const handleSelectResult = (href: string) => {
    router.push(href);
    setIsSearchOpen(false);
    setSearchQuery("");
  };

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchedPages = trimmedQuery
    ? QUICK_SEARCH_LINKS.filter(
        (item) =>
          item.name.toLowerCase().includes(trimmedQuery) ||
          item.desc?.toLowerCase().includes(trimmedQuery) ||
          item.category.toLowerCase().includes(trimmedQuery)
      )
    : QUICK_SEARCH_LINKS.slice(0, 4);

  const matchedModels = trimmedQuery
    ? POPULAR_MODELS.filter((item) =>
        item.name.toLowerCase().includes(trimmedQuery)
      )
    : POPULAR_MODELS.slice(0, 3);



  return (
    <>
      <header className={styles.header}>
        <div className={`${styles.layoutShell} ${styles.headerBar}`}>
        {/* ── LEFT CLUSTER: LOGO + SEARCH BAR ── */}
        <div className={styles.headerLeftCluster}>
          <Logo size="sm" font="serif" className={styles.headerTopLeftLogo} />

          {/* Search Box */}
          <div ref={searchContainerRef} className={styles.headerSearchContainer}>
            <form onSubmit={handleSearchSubmit} className={styles.headerSearchWrap}>
              <Search size={15} className={styles.headerSearchIcon} />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                className={styles.headerSearchInput}
                aria-label="Search OpenVals"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className={styles.headerSearchClearBtn}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </form>

            <AnimatePresence>
              {isSearchOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.12 }}
                  className={styles.headerSearchDropdown}
                >
                  {matchedPages.length > 0 && (
                    <div className={styles.headerSearchDropdownSection}>
                      {trimmedQuery ? "Pages & Solutions" : "Quick Access"}
                    </div>
                  )}
                  {matchedPages.map((item) => (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => handleSelectResult(item.href)}
                      className={styles.headerSearchItem}
                    >
                      <div className={styles.headerSearchItemLeft}>
                        <span className={styles.headerSearchItemName}>{item.name}</span>
                        {item.desc && (
                          <span className={styles.headerSearchItemDesc}>{item.desc}</span>
                        )}
                      </div>
                      <span className={styles.headerSearchItemBadge}>{item.category}</span>
                    </button>
                  ))}

                  {matchedModels.length > 0 && (
                    <>
                      <div className={styles.headerSearchDropdownSection} style={{ marginTop: "6px" }}>
                        Models
                      </div>
                      {matchedModels.map((item) => (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => handleSelectResult(item.href)}
                          className={styles.headerSearchItem}
                        >
                          <div className={styles.headerSearchItemLeft}>
                            <span className={styles.headerSearchItemName}>{item.name}</span>
                          </div>
                          <span className={styles.headerSearchItemBadge}>Model</span>
                        </button>
                      ))}
                    </>
                  )}

                  {trimmedQuery && (
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className={styles.headerSearchActionItem}
                    >
                      <span>Search models for &quot;{searchQuery}&quot;</span>
                      <ArrowRight size={13} />
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ── RIGHT CLUSTER: NAV LINKS + DIVIDER + AUTH ACTIONS ── */}
        <div className={styles.headerRightCluster}>
          <nav className={styles.navBarWithIcons} aria-label="Main Navigation">
            {/* 0. AIxLence */}
            <Link
              href="/aixlence"
              className={`${styles.navIconLink} ${pathname?.startsWith("/aixlence") && !pathname?.startsWith("/aixlence-docs") ? styles.navIconLinkActive : ""}`}
            >
              <span>AIxLence</span>
            </Link>

            {/* 1. Models */}
            <Link
              href="/models"
              className={`${styles.navIconLink} ${pathname?.startsWith("/models") ? styles.navIconLinkActive : ""}`}
            >
              <span>Models</span>
            </Link>

            {/* 2. Datasets */}
            <Link
              href="/datasets"
              className={`${styles.navIconLink} ${pathname?.startsWith("/datasets") ? styles.navIconLinkActive : ""}`}
            >
              <span>Datasets</span>
            </Link>

            {/* 3. Spaces */}
            {/* <Link
              href="/spaces"
              className={`${styles.navIconLink} ${pathname?.startsWith("/spaces") ? styles.navIconLinkActive : ""}`}
            >
              <span>Spaces</span>
            </Link> */}

            {/* 5. Docs */}
            <div
              className={styles.dropdown}
              onMouseEnter={() => setOpenDropdown("Docs")}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <Link
                href="/docs"
                onClick={() => setOpenDropdown(null)}
                className={`${styles.navIconLink} ${pathname?.includes("docs") ? styles.navIconLinkActive : ""}`}
              >
                <span>Docs</span>
              </Link>

              {openDropdown === "Docs" && (
                <motion.div
                  key="dropdown-docs"
                  className={styles.dropdownContent}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Link
                    href="/openvals-docs"
                    className={styles.dropdownItem}
                    onClick={() => setOpenDropdown(null)}
                    style={{
                      background: pathname?.startsWith("/openvals-docs") ? "rgba(37, 99, 235, 0.1)" : undefined,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", width: "100%" }}>
                      <div style={{ fontWeight: 500, color: pathname?.startsWith("/openvals-docs") ? "#2563eb" : "var(--text-main)" }}>
                        OpenVals Docs
                      </div>
                      {pathname?.startsWith("/openvals-docs") && <Check size={14} style={{ color: "#2563eb", flexShrink: 0, strokeWidth: 2.4 }} />}
                    </div>
                    <div style={{ fontSize: "var(--font-size-body-small)", color: "var(--text-muted)", marginTop: "2px", whiteSpace: "normal" }}>
                      AI evaluation, DRS & benchmarking
                    </div>
                  </Link>

                  <Link
                    href="/aixlence-docs"
                    className={styles.dropdownItem}
                    onClick={() => setOpenDropdown(null)}
                    style={{
                      background: pathname?.startsWith("/aixlence-docs") ? "rgba(37, 99, 235, 0.1)" : undefined,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", width: "100%" }}>
                      <div style={{ fontWeight: 500, color: pathname?.startsWith("/aixlence-docs") ? "#2563eb" : "var(--text-main)" }}>
                        AIxLence Docs
                      </div>
                      {pathname?.startsWith("/aixlence-docs") && <Check size={14} style={{ color: "#2563eb", flexShrink: 0, strokeWidth: 2.4 }} />}
                    </div>
                    <div style={{ fontSize: "var(--font-size-body-small)", color: "var(--text-muted)", marginTop: "2px", whiteSpace: "normal" }}>
                      Readiness diagnostics & roadmap
                    </div>
                  </Link>
                </motion.div>
              )}
            </div>
            
            {/* 7. Pricing */}
            <Link
              href="/pricing"
              className={`${styles.navIconLink} ${pathname?.startsWith("/pricing") ? styles.navIconLinkActive : ""}`}
            >
              <span>Pricing</span>
            </Link>

            {/* 8. Daily Papers, blog, Slack, LinkedIn and GitHub */}
            <MoreMenu />
          </nav>

          {/* Vertical Divider */}
          <div className={styles.headerVerticalDivider} aria-hidden="true" />

          {/* GitHub with live stars and forks (visible on tablet/desktop) */}
          <Link
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.headerGithubBtn}
            aria-label={githubLabel(githubStats)}
            title={githubLabel(githubStats)}
            onClick={() => setIsMenuOpen(false)}
          >
            <GithubIcon size={18} />
            <GithubStats stats={githubStats} />
          </Link>

          {/* Log In and Sign Up, or the person's profile */}
          <AccountMenu />

          {/* Mobile Menu Toggle Button */}
          <button
            className={styles.menuToggle}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        </div>
      </header>
      <div className={styles.headerSpacer} aria-hidden="true" />

      {/* ── MOBILE MENU DRAWER ── */}
      {isMenuOpen && (
        <motion.div
          key="mobile-nav-panel"
          className={styles.mobileMenu}
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
        >
          {/* Mobile Search Input */}
          <form
            onSubmit={(e) => {
              handleSearchSubmit(e);
              setIsMenuOpen(false);
            }}
            className={styles.mobileSearchForm}
          >
            <Search size={16} className={styles.headerSearchIcon} />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.mobileSearchInputField}
              aria-label="Search OpenVals"
            />
          </form>

          {/* Mobile CTA Buttons */}
          <div className={styles.mobileCtaWrapper}>
            <MobileAccount onNavigate={() => setIsMenuOpen(false)} />
            <Link
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.mobileGithubBtn}
              aria-label={githubLabel(githubStats)}
              title={githubLabel(githubStats)}
              onClick={() => setIsMenuOpen(false)}
            >
              <GithubIcon size={18} />
              {githubStats ? <GithubStats stats={githubStats} /> : <span>GitHub</span>}
            </Link>
          </div>

          {/* Mobile Nav Links */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <Link
              href="/aixlence"
              onClick={() => setIsMenuOpen(false)}
              style={{ display: "flex", alignItems: "center", fontSize: "var(--font-size-body-medium)", fontWeight: 500, color: "var(--text-main)" }}
            >
              <span>AIxLence</span>
            </Link>

            <Link
              href="/models"
              onClick={() => setIsMenuOpen(false)}
              style={{ display: "flex", alignItems: "center", fontSize: "var(--font-size-body-medium)", fontWeight: 500, color: "var(--text-main)" }}
            >
              <span>Models</span>
            </Link>

            <Link
              href="/datasets"
              onClick={() => setIsMenuOpen(false)}
              style={{ display: "flex", alignItems: "center", fontSize: "var(--font-size-body-medium)", fontWeight: 500, color: "var(--text-main)" }}
            >
              <span>Datasets</span>
            </Link>

            <Link
              href="/papers"
              onClick={() => setIsMenuOpen(false)}
              style={{ display: "flex", alignItems: "center", fontSize: "var(--font-size-body-medium)", fontWeight: 500, color: "var(--text-main)" }}
            >
              <span>Daily Papers</span>
            </Link>

            <Link
              href="/blog"
              onClick={() => setIsMenuOpen(false)}
              style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "var(--font-size-body-medium)", fontWeight: 500, color: "var(--text-main)" }}
            >
              <span>Research &amp; Blog</span>
            </Link>

            <Link
              href="/tools"
              onClick={() => setIsMenuOpen(false)}
              style={{ display: "flex", alignItems: "center", fontSize: "var(--font-size-body-medium)", fontWeight: 500, color: "var(--text-main)" }}
            >
              <span>Tools</span>
            </Link>

            {/* <Link
              href="/spaces"
              onClick={() => setIsMenuOpen(false)}
              style={{ display: "flex", alignItems: "center", fontSize: "var(--font-size-body-medium)", fontWeight: 500, color: "var(--text-main)" }}
            >
              <span>Spaces</span>
            </Link> */}

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <Link
                href="/docs"
                onClick={() => setIsMenuOpen(false)}
                style={{ display: "flex", alignItems: "center", fontSize: "var(--font-size-body-medium)", fontWeight: 500, color: "var(--text-main)" }}
              >
                <span>Docs</span>
              </Link>
              <div style={{ paddingLeft: "28px", display: "flex", flexDirection: "column", gap: "10px", marginTop: "4px" }}>
                <Link
                  href="/openvals-docs"
                  onClick={() => setIsMenuOpen(false)}
                  style={{ fontSize: "var(--font-size-body-medium)", color: pathname?.startsWith("/openvals-docs") ? "#2563eb" : "var(--text-muted)" }}
                >
                  OpenVals Docs
                </Link>
                <Link
                  href="/aixlence-docs"
                  onClick={() => setIsMenuOpen(false)}
                  style={{ fontSize: "var(--font-size-body-medium)", color: pathname?.startsWith("/aixlence-docs") ? "#2563eb" : "var(--text-muted)" }}
                >
                  AIxLence Docs
                </Link>
              </div>
            </div>
            
            <Link
              href="/pricing"
              onClick={() => setIsMenuOpen(false)}
              style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "var(--font-size-body-medium)", fontWeight: 500, color: "var(--text-main)" }}
            >
              <span>Pricing</span>
            </Link>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <span style={{ fontSize: "var(--font-size-body-medium)", fontWeight: 500, color: "var(--text-main)" }}>Community</span>
              <div style={{ paddingLeft: "28px", display: "flex", flexDirection: "column", gap: "10px", marginTop: "4px" }}>
                {COMMUNITY_LINKS.map(({ name, href, Icon }) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsMenuOpen(false)}
                    style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "var(--font-size-body-medium)", color: "var(--text-muted)" }}
                  >
                    <Icon size={16} /> {name}
                  </a>
                ))}
              </div>
            </div>
            

            {/* <Link
              href="/book-a-demo"
              onClick={() => setIsMenuOpen(false)}
              style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "var(--font-size-body-medium)", fontWeight: 500, color: "var(--text-main)" }}
            >
              <span>Book A Demo</span>
            </Link> */}
            {/* <div style={{ borderTop: "1px solid var(--border)", paddingTop: "14px", marginTop: "6px", display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ fontSize: "var(--font-size-body-small)", fontWeight: 500, textTransform: "uppercase", color: "var(--accent)", letterSpacing: "0.08em" }}>
                Solutions & Insights
              </div>
              <Link href="/book-a-demo" onClick={() => setIsMenuOpen(false)} style={{ fontSize: "var(--font-size-body-medium)", color: "var(--text-muted)" }}>
                Book a Demo
              </Link>
              
            </div> */}
          </div>
        </motion.div>
      )}
    </>
  );
}
