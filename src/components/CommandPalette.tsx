"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  Archive,
  Award,
  Briefcase,
  Check,
  Copy,
  GraduationCap,
  Home,
  Mail,
  Map,
  Monitor,
  Moon,
  Phone,
  Search,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { useTheme } from "./ThemeProvider";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";

interface CommandItem {
  id: string;
  group: "Navigate" | "Actions" | "Elsewhere";
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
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
  const { setTheme } = useTheme();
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

  const items: CommandItem[] = useMemo(
    () => [
      { id: "nav-home", group: "Navigate", label: "Home", icon: Home, onSelect: () => jumpTo("home") },
      { id: "nav-about", group: "Navigate", label: "About", icon: User, onSelect: () => jumpTo("about") },
      { id: "nav-now", group: "Navigate", label: "Now", icon: Sparkles, onSelect: () => jumpTo("now") },
      { id: "nav-journey", group: "Navigate", label: "Journey", icon: Map, onSelect: () => jumpTo("journey") },
      { id: "nav-exp", group: "Navigate", label: "Experience", icon: Briefcase, onSelect: () => jumpTo("experience") },
      { id: "nav-edu", group: "Navigate", label: "Education & Skills", icon: GraduationCap, onSelect: () => jumpTo("education") },
      { id: "nav-cred", group: "Navigate", label: "Credentials & Awards", icon: Award, onSelect: () => jumpTo("credentials") },
      { id: "nav-work", group: "Navigate", label: "Selected Work", icon: Briefcase, onSelect: () => jumpTo("work") },
      { id: "nav-contact", group: "Navigate", label: "Contact", icon: Mail, onSelect: () => jumpTo("contact") },
      { id: "nav-commits", group: "Navigate", label: "Engineering Impact", icon: Activity, onSelect: () => jumpTo("commits") },
      {
        id: "nav-archive",
        group: "Navigate",
        label: "Archive & Case Studies",
        hint: "/archive",
        icon: Archive,
        onSelect: () => {
          onClose();
          router.push("/archive");
        },
      },
      {
        id: "act-email",
        group: "Actions",
        label: copiedKey === "email" ? "Copied email" : `Copy email — ${PROFILE.email}`,
        icon: copiedKey === "email" ? Check : Copy,
        onSelect: () => copyText(PROFILE.email, "email"),
      },
      {
        id: "act-phone",
        group: "Actions",
        label: copiedKey === "phone" ? "Copied phone" : `Copy phone — ${PROFILE.phone}`,
        icon: copiedKey === "phone" ? Check : Phone,
        onSelect: () => copyText(PROFILE.phone, "phone"),
      },
      {
        id: "act-light",
        group: "Actions",
        label: "Switch to light theme",
        icon: Sun,
        onSelect: () => {
          setTheme("light");
          onClose();
        },
      },
      {
        id: "act-dark",
        group: "Actions",
        label: "Switch to dark theme",
        icon: Moon,
        onSelect: () => {
          setTheme("dark");
          onClose();
        },
      },
      {
        id: "act-system",
        group: "Actions",
        label: "Match system theme",
        icon: Monitor,
        onSelect: () => {
          setTheme("system");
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
    [copiedKey, setTheme]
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
      className="fixed inset-0 z-50 flex items-start justify-center pt-[16vh] px-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-border bg-popover text-popover-foreground overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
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
            className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-3">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground font-mono">
              No matching commands found.
            </div>
          ) : (
            groups.map((group) => {
              const groupItems = filtered.filter((i) => i.group === group);
              if (!groupItems.length) return null;
              return (
                <div key={group}>
                  <div className="px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                    {group}
                  </div>
                  <div className="space-y-0.5">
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
                          className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-sm text-left transition-colors cursor-pointer ${
                            isActive
                              ? "bg-muted text-foreground"
                              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                          }`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <Icon className="w-4 h-4 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.hint && (
                            <span className="text-[11px] font-mono text-muted-foreground shrink-0">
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
