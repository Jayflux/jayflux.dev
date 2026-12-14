"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Download } from "lucide-react";
import { PROFILE } from "@/data/portfolio";

// Numbers match the "01 / Manifesto"-style labels on each section.
const NAV_LINKS = [
  { id: "about", no: "01", label: "Manifesto" },
  { id: "journey", no: "02", label: "Journey" },
  { id: "work", no: "03", label: "Work" },
  { id: "specs", no: "04", label: "Specs" },
];

export function Navbar({ onOpenCommand }: { onOpenCommand?: () => void }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  // Real anchors: they can be opened in a new tab, copied, and update the URL hash.
  const hrefFor = (id: string) => (isHome ? `#${id}` : `/#${id}`);
  const [activeId, setActiveId] = useState<string>("home");

  useEffect(() => {
    if (pathname !== "/") {
      setActiveId("");
      return;
    }

    const sectionIds = ["home", "about", "journey", "work", "specs", "contact"];
    const onScroll = () => {
      let current = "home";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.35) {
            current = id;
          }
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-md border-b border-white/[0.08]">
      <nav
        aria-label="Main navigation"
        className="mx-auto max-w-[1320px] px-4 sm:px-8 py-3 sm:py-0 sm:h-16 flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
      >
        {/* Left Wordmark */}
        <Link
          href={isHome ? "#home" : "/"}
          aria-label="najwan — back to top"
          className="inline-flex items-baseline text-lg sm:text-xl font-semibold tracking-tight text-foreground hover:opacity-90 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-pink rounded"
        >
          <span>najwan</span>
          <span className="text-accent-orange">.</span>
        </Link>

        {/* Center Navigation (wraps cleanly to second row on narrow screens) */}
        <div className="order-3 sm:order-2 w-full sm:w-auto flex items-center justify-center gap-4 sm:gap-7 pt-2 sm:pt-0 border-t border-white/[0.06] sm:border-t-0">
          {NAV_LINKS.map((item) => {
            const isActive = isHome && activeId === item.id;
            return (
              <a
                key={item.id}
                href={hrefFor(item.id)}
                aria-current={isActive ? "location" : undefined}
                className={`group inline-flex items-baseline gap-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-pink rounded px-1 py-1 ${
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span
                  className={`hidden md:inline font-mono text-xs tabular-nums transition-colors ${
                    isActive
                      ? "text-accent-pink"
                      : "text-subtle-foreground group-hover:text-muted-foreground"
                  }`}
                >
                  /{item.no}
                </span>
                <span
                  className={
                    isActive
                      ? "underline underline-offset-4 decoration-accent-pink"
                      : undefined
                  }
                >
                  {item.label}
                </span>
              </a>
            );
          })}
        </div>

        {/* Right: Cmd+K, contact link and the primary CTA (CV) */}
        <div className="order-2 sm:order-3 flex items-center gap-3">
          {onOpenCommand && (
            <button
              type="button"
              onClick={onOpenCommand}
              aria-label="Open command palette"
              className="hidden lg:inline-flex items-center px-2 py-1 rounded-md border border-white/10 bg-card text-xs font-mono text-muted-foreground hover:text-foreground hover:border-white/20 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-pink"
            >
              ⌘K
            </button>
          )}
          <a
            href={hrefFor("contact")}
            className="hidden sm:inline text-sm font-medium text-muted-foreground hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-pink rounded px-1 py-1"
          >
            Contact
          </a>
          <a
            href={PROFILE.cvUrl}
            download="CV-Muhamad-Najwan.pdf"
            className="inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-foreground bg-foreground text-background text-sm font-medium hover:bg-transparent hover:text-foreground transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-pink"
          >
            <Download className="w-4 h-4" strokeWidth={1.5} />
            <span>CV</span>
          </a>
        </div>
      </nav>
    </header>
  );
}
