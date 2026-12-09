"use client";

import React from "react";
import { Menu, X } from "lucide-react";
import Header from "./Header";
import DocsProductSwitcher from "./DocsProductSwitcher";
import DocsTopNavTabs, { DocsTabItem } from "./DocsTopNavTabs";

interface DocsGlobalHeaderProps {
  currentSuite: "openvals" | "aixlence";
  tabs: DocsTabItem[];
  onToggleMobileMenu?: () => void;
  isMobileMenuOpen?: boolean;
}

export default function DocsGlobalHeader({
  currentSuite,
  tabs,
  onToggleMobileMenu,
  isMobileMenuOpen = false,
}: DocsGlobalHeaderProps) {
  return (
    <>
      {/* The site's normal header (fixed, with its own spacer), as on every other page. */}
      <Header />

      <header
        className="docsGlobalHeader"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          width: "100%",
          background: "var(--docs-header, rgba(255, 255, 255, 0.94))",
          backdropFilter: "blur(14px)",
        }}
      >
        {/* Docs bar: product switcher, section tabs and the sidebar toggle on small screens */}
        <div
          className="docsGlobalHeaderRow2"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            height: "48px",
            padding: "0 28px",
            borderBottom: "1px solid var(--docs-border-soft, #e2e8f0)",
          }}
        >
          {onToggleMobileMenu && (
            <button
              type="button"
              onClick={onToggleMobileMenu}
              aria-label={isMobileMenuOpen ? "Close docs menu" : "Open docs menu"}
              className="docsMobileMenuBtn"
              style={{
                flexShrink: 0,
                alignItems: "center",
                justifyContent: "center",
                width: "34px",
                height: "34px",
                borderRadius: "6px",
                border: "1px solid var(--docs-border, rgba(255, 255, 255, 0.15))",
                background: "var(--docs-card, #121420)",
                color: "var(--docs-heading, #ffffff)",
                cursor: "pointer",
              }}
            >
              {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          )}

          <div style={{ flexShrink: 0 }}>
            <DocsProductSwitcher currentSuite={currentSuite} />
          </div>

          <div style={{ minWidth: 0, flex: 1, overflowX: "auto", scrollbarWidth: "none", display: "flex", alignItems: "center", height: "100%" }}>
            <DocsTopNavTabs tabs={tabs} />
          </div>
        </div>
      </header>
    </>
  );
}
