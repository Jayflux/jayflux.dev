"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV_LINKS = [
  { id: "about", label: "Manifesto" },
  { id: "journey", label: "Journey" },
  { id: "work", label: "Work" },
  { id: "specs", label: "Specs" },
];

export function Navbar({ onOpenCommand }: { onOpenCommand?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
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

  const scrollTo = (id: string) => {
    if (pathname !== "/") {
      router.push(`/#${id}`);
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-50 bg-[#111113]/90 backdrop-blur-md border-b border-white/[0.08]">
      <nav
        aria-label="Main navigation"
        className="mx-auto max-w-[1320px] px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5"
      >
        {/* Left Wordmark */}
        {pathname === "/" ? (
          <button
            type="button"
            onClick={() => scrollTo("home")}
            className="inline-flex items-baseline text-lg sm:text-xl font-semibold tracking-tight text-[#f4f4f5] hover:opacity-90 transition-opacity cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F] rounded"
          >
            <span>najwan</span>
            <span className="text-[#EC6426]">.</span>
          </button>
        ) : (
          <Link
            href="/"
            className="inline-flex items-baseline text-lg sm:text-xl font-semibold tracking-tight text-[#f4f4f5] hover:opacity-90 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F] rounded"
          >
            <span>najwan</span>
            <span className="text-[#EC6426]">.</span>
          </Link>
        )}

        {/* Center Navigation (wraps cleanly to second row on narrow screens) */}
        <div className="order-3 sm:order-2 w-full sm:w-auto flex items-center justify-center gap-4 sm:gap-7 pt-1 sm:pt-0 border-t border-white/[0.06] sm:border-t-0">
          {NAV_LINKS.map((item) => {
            const isActive = pathname === "/" && activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className={`text-sm font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F] rounded px-1 py-0.5 ${
                  isActive
                    ? "text-[#f4f4f5] underline underline-offset-4 decoration-[#E4A5CA]"
                    : "text-[#a1a1aa] hover:text-[#f4f4f5]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Right Contact Link + Cmd+K */}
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
            href="/#contact"
            onClick={(e) => {
              if (pathname === "/") {
                e.preventDefault();
                scrollTo("contact");
              }
            }}
            className="text-sm font-medium text-[#f4f4f5] hover:text-[#E4A5CA] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F] rounded px-1 py-0.5"
          >
            Let&apos;s Talk
          </a>
        </div>
      </nav>
    </header>
  );
}
