"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  Briefcase,
  Check,
  Copy,
  Download,
  Home,
  Layers,
  Mail,
  Map,
  Moon,
  Phone,
  Search,
  Sun,
  User,
  X,
} from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";
import { useTheme } from "./ThemeProvider";

interface CommandItem {
  id: string;
  group: "Navigate" | "Actions" | "Elsewhere";
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  onSelect: () => void;
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      const t = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(t);
    }
  }, [open]);

  const jumpTo = (id: string) => {
    onClose();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      router.push(`/#${id}`);
    }
  };

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey(null);
      onClose();
    }, 650);
  };

  const isDark = resolvedTheme === "dark";

  const items: CommandItem[] = useMemo(
    () => [
      { id: "nav-home", group: "Navigate", label: "Home", icon: Home, onSelect: () => jumpTo("home") },
      { id: "nav-about", group: "Navigate", label: "Manifesto", icon: User, onSelect: () => jumpTo("about") },
      { id: "nav-journey", group: "Navigate", label: "Work experience", icon: Map, onSelect: () => jumpTo("journey") },
      { id: "nav-work", group: "Navigate", label: "Selected work", icon: Briefcase, onSelect: () => jumpTo("work") },
      { id: "nav-specs", group: "Navigate", label: "Stack & credentials", icon: Layers, onSelect: () => jumpTo("specs") },
      { id: "nav-contact", group: "Navigate", label: "Contact", icon: Mail, onSelect: () => jumpTo("contact") },
      {
        id: "nav-archive",
        group: "Navigate",
        label: "Archive & case studies",
        hint: "/archive",
        icon: Archive,
        onSelect: () => {
          onClose();
          router.push("/archive");
        },
      },
      {
        id: "act-theme",
        group: "Actions",
        label: isDark ? "Switch to light mode" : "Switch to dark mode",
        icon: isDark ? Sun : Moon,
        onSelect: () => {
          setTheme(isDark ? "light" : "dark");
          onClose();
        },
      },
      {
        id: "act-email",
        group: "Actions",
        label: copiedKey === "email" ? "Copied email" : `Copy email: ${PROFILE.email}`,
        icon: copiedKey === "email" ? Check : Copy,
        onSelect: () => copyText(PROFILE.email, "email"),
      },
      {
        id: "act-phone",
        group: "Actions",
        label: copiedKey === "phone" ? "Copied phone" : `Copy phone: ${PROFILE.phone}`,
        icon: copiedKey === "phone" ? Check : Phone,
        onSelect: () => copyText(PROFILE.phone, "phone"),
      },
      {
        id: "act-cv",
        group: "Actions",
        label: "Download CV (PDF)",
        hint: "CV-Muhamad-Najwan.pdf",
        icon: Download,
        onSelect: () => {
          const link = document.createElement("a");
          link.href = PROFILE.cvUrl;
          link.download = "CV-Muhamad-Najwan.pdf";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          onClose();
        },
      },
      {
        id: "ext-github",
        group: "Elsewhere",
        label: "GitHub (@Jayflux)",
        hint: "github.com/Jayflux",
        icon: GithubIcon,
        onSelect: () => {
          window.open(PROFILE.github, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "ext-linkedin",
        group: "Elsewhere",
        label: "LinkedIn (Muhamad Najwan)",
        hint: "linkedin.com/in/mnajwannn",
        icon: LinkedinIcon,
        onSelect: () => {
          window.open(PROFILE.linkedin, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
    ],
    [copiedKey, isDark]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q) ||
        (i.hint && i.hint.toLowerCase().includes(q))
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) =>
          filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === "Enter" && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].onSelect();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, activeIndex, onClose]);

  if (!open) return null;

  const groups: Array<"Navigate" | "Actions" | "Elsewhere"> = [
    "Navigate",
    "Actions",
    "Elsewhere",
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 flex items-start justify-center pt-[16vh] px-4 bg-[#070b18]/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-lg border border-rule bg-popover text-popover-foreground overflow-hidden shadow-[0_24px_64px_rgba(4,8,20,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search className="w-4 h-4 text-subtle-foreground shrink-0" strokeWidth={1.5} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-3">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground font-mono">
              No matching commands
            </div>
          ) : (
            groups.map((group) => {
              const groupItems = filtered.filter((i) => i.group === group);
              if (!groupItems.length) return null;
              return (
                <div key={group}>
                  <div className="px-3 py-1 text-xs font-mono text-subtle-foreground">
                    {group}
                  </div>
                  <div className="space-y-1">
                    {groupItems.map((item) => {
                      const idx = filtered.indexOf(item);
                      const Icon = item.icon;
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={item.onSelect}
                          className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded text-sm text-left transition-colors cursor-pointer ${
                            isActive
                              ? "bg-muted text-foreground"
                              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                          }`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.hint && (
                            <span className="text-xs font-mono text-subtle-foreground shrink-0">
                              {item.hint}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
