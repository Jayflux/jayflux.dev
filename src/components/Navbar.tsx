"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Download, Moon, Sun } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { useTheme } from "./ThemeProvider";

// Numbers match the "01 / Manifesto"-style editorial indices on each section.
const NAV_LINKS = [
  { id: "about", no: "01", label: "Manifesto" },
  { id: "journey", no: "02", label: "Journey" },
  { id: "work", no: "03", label: "Work" },
  { id: "specs", no: "04", label: "Specs" },
];

function ToriiEmblem() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 20"
      className="w-4 h-3.5 text-accent-torii shrink-0"
      fill="currentColor"
    >
      <path d="M1 3.2C7.5 1.4 16.5 1.4 23 3.2V5.3C16.5 3.9 7.5 3.9 1 5.3V3.2Z" />
      <rect x="3" y="7.4" width="18" height="1.8" rx="0.5" />
      <rect x="5.5" y="4.2" width="2.2" height="14.6" rx="0.5" />
      <rect x="16.3" y="4.2" width="2.2" height="14.6" rx="0.5" />
      <rect x="11.1" y="4.2" width="1.8" height="3.6" rx="0.3" />
    </svg>
  );
}

export function Navbar({ onOpenCommand }: { onOpenCommand?: () => void }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const hrefFor = (id: string) => (isHome ? `#${id}` : `/#${id}`);
  const [activeId, setActiveId] = useState<string>("home");
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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

  const isDark = !mounted || resolvedTheme === "dark";
  const toggleTheme = () => setTheme(isDark ? "light" : "dark");

  return (
    <header className="sticky top-0 z-50 px-4 sm:px-6 pt-2.5 pointer-events-none">
      <nav
        aria-label="Main navigation"
        className="tokyo-plaque pointer-events-auto mx-auto max-w-[1160px] rounded-lg px-4 sm:px-5 py-2 sm:py-0 sm:h-12 flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
      >
        {/* Left Wordmark + Architectural Torii Emblem */}
        <Link
          href={isHome ? "#home" : "/"}
          aria-label="najwan, back to top"
          className="inline-flex items-center gap-2 text-base sm:text-lg font-semibold tracking-tight text-foreground hover:opacity-90 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
        >
          <ToriiEmblem />
          <span>
            najwan<span className="text-accent-torii">.</span>
          </span>
        </Link>

        {/* Center Editorial Numbered Navigation */}
        <div className="order-3 sm:order-2 w-full sm:w-auto flex items-center justify-center gap-4 sm:gap-6 pt-2 sm:pt-0 border-t border-border sm:border-t-0">
          {NAV_LINKS.map((item) => {
            const isActive = isHome && activeId === item.id;
            return (
              <a
                key={item.id}
                href={hrefFor(item.id)}
                aria-current={isActive ? "location" : undefined}
                className={`group inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-1 py-1.5 min-h-[36px] ${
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
                      ? "underline underline-offset-[5px] decoration-accent-pink"
                      : undefined
                  }
                >
                  {item.label}
                </span>
              </a>
            );
          })}
        </div>

        {/* Right: Icon-Only Theme Keycap, Cmd+K Keycap, Contact & CV */}
        <div className="order-2 sm:order-3 flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="kbd-cap inline-flex items-center justify-center w-9 h-9 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {isDark ? (
              <Sun className="w-4 h-4" strokeWidth={1.5} />
            ) : (
              <Moon className="w-4 h-4" strokeWidth={1.5} />
            )}
          </button>

          {onOpenCommand && (
            <button
              type="button"
              onClick={onOpenCommand}
              aria-label="Open command palette"
              className="kbd-cap hidden lg:inline-flex items-center h-9 px-2.5 rounded-lg text-xs font-mono text-muted-foreground hover:text-foreground cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              ⌘K
            </button>
          )}

          <a
            href={hrefFor("contact")}
            className="hidden sm:inline-flex items-center h-9 px-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          >
            Contact
          </a>

          <a
            href={PROFILE.cvUrl}
            download="CV-Muhamad-Najwan.pdf"
            className="inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-primary bg-primary text-primary-foreground text-xs sm:text-sm font-medium hover:bg-transparent hover:text-foreground transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Download className="w-4 h-4" strokeWidth={1.5} />
            <span>CV</span>
          </a>
        </div>
      </nav>
    </header>
  );
}
