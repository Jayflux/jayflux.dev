"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Monitor, Moon, Search, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { PROFILE } from "@/data/portfolio";

const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "credentials", label: "Credentials" },
  { id: "work", label: "Work" },
  { id: "contact", label: "Contact" },
];

export function Navbar({ onOpenCommand }: { onOpenCommand: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, cycleTheme } = useTheme();
  const [activeId, setActiveId] = useState("home");
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      setScrollProgress(
        maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0
      );

      if (pathname !== "/") {
        setActiveId("");
        return;
      }

      const sectionOrder = [
        { id: "home", nav: "home" },
        { id: "about", nav: "about" },
        { id: "now", nav: "about" },
        { id: "journey", nav: "about" },
        { id: "experience", nav: "about" },
        { id: "education", nav: "about" },
        { id: "credentials", nav: "credentials" },
        { id: "work", nav: "work" },
        { id: "contact", nav: "contact" },
        { id: "commits", nav: "contact" },
      ];

      let current = "home";
      for (const item of sectionOrder) {
        const el = document.getElementById(item.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.38) {
            current = item.nav;
          }
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  const scrollTo = (id: string) => {
    if (pathname !== "/") {
      router.push(`/#${id}`);
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const ThemeIcon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-background/90 backdrop-blur-md border-b border-border">
      <div
        role="progressbar"
        aria-label="Page scroll progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(scrollProgress)}
        className="h-[2px] bg-[var(--accent-cobalt)] transition-[width] duration-75"
        style={{ width: `${scrollProgress}%` }}
      />
      <nav
        aria-label="Main navigation"
        className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3"
      >
        <button
          type="button"
          onClick={() => scrollTo("home")}
          className="px-3 py-1.5 rounded-lg border border-border bg-card font-medium tracking-tight text-sm sm:text-base hover:bg-muted transition-colors cursor-pointer"
        >
          {PROFILE.brand}
        </button>

        <div className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === "/" && activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => router.push("/archive")}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              pathname === "/archive"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
            }`}
          >
            Archive
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCommand}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-mono text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span className="hidden sm:inline">Search</span>
            <kbd className="px-1.5 py-0.5 rounded bg-muted text-[10px] border border-border">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={cycleTheme}
            aria-label={`Theme: ${theme}. Click to switch.`}
            title={`Theme: ${theme} (click to switch)`}
            className="w-9 h-9 rounded-lg border border-border bg-card hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <ThemeIcon className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </nav>
    </header>
  );
}
