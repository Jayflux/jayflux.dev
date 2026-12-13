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
    <header className="sticky top-0 z-50 bg-[#111113]/90 backdrop-blur-md border-b border-white/[0.08]">
      <nav
        aria-label="Main navigation"
        className="mx-auto max-w-[1320px] px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5"
      >
        {/* Left Wordmark */}
        <Link
          href={isHome ? "#home" : "/"}
          aria-label="najwan — back to top"
          className="inline-flex items-baseline text-lg sm:text-xl font-semibold tracking-tight text-[#f4f4f5] hover:opacity-90 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F] rounded"
        >
          <span>najwan</span>
          <span className="text-[#EC6426]">.</span>
        </Link>

        {/* Center Navigation (wraps cleanly to second row on narrow screens) */}
        <div className="order-3 sm:order-2 w-full sm:w-auto flex items-center justify-center gap-4 sm:gap-7 pt-1 sm:pt-0 border-t border-white/[0.06] sm:border-t-0">
          {NAV_LINKS.map((item) => {
            const isActive = isHome && activeId === item.id;
            return (
              <a
                key={item.id}
                href={hrefFor(item.id)}
                aria-current={isActive ? "location" : undefined}
                className={`group inline-flex items-baseline gap-1 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F] rounded px-1 py-0.5 ${
                  isActive
                    ? "text-[#f4f4f5]"
                    : "text-[#a1a1aa] hover:text-[#f4f4f5]"
                }`}
              >
                <span
                  className={`hidden md:inline font-mono text-[10px] tabular-nums transition-colors ${
                    isActive ? "text-[#E4A5CA]" : "text-[#52525b] group-hover:text-[#71717a]"
                  }`}
                >
                  /{item.no}
                </span>
                <span
                  className={
                    isActive
                      ? "underline underline-offset-4 decoration-[#E4A5CA]"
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
              className="hidden lg:inline-flex items-center px-2 py-1 rounded border border-white/10 bg-[#18181b] text-xs font-mono text-[#a1a1aa] hover:text-[#f4f4f5] hover:border-white/20 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F]"
            >
              ⌘K
            </button>
          )}
          <a
            href={hrefFor("contact")}
            className="hidden sm:inline text-sm font-medium text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F] rounded px-1 py-0.5"
          >
            Contact
          </a>
          <a
            href={PROFILE.cvUrl}
            download="CV-Muhamad-Najwan.pdf"
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#f4f4f5] bg-[#f4f4f5] text-[#111113] text-sm font-medium hover:bg-transparent hover:text-[#f4f4f5] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F]"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={2} />
            <span>CV</span>
          </a>
        </div>
      </nav>
    </header>
  );
}
