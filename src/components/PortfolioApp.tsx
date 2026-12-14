"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  FileText,
  Mail,
  Play,
} from "lucide-react";
import {
  CREDENTIALS,
  EDUCATION,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  type ProjectItem,
} from "@/data/portfolio";
import type { GitHubPayload } from "@/app/api/github/route";
import { prefersReducedMotion } from "@/lib/gsap";
import { GithubIcon, LinkedinIcon, TechIcon } from "./BrandIcons";
import { Navbar } from "./Navbar";
import { CommandPalette } from "./CommandPalette";
import { PortfolioConsole, type ConsoleTargetSection } from "./PortfolioConsole";
import { KeycapField } from "./KeycapField";
import { ProjectDetailModal } from "./ProjectDetailModal";

const DISPLAY_NAME_KEY = "najwan-console-display-name";
const DEFAULT_DISPLAY_NAME = "Najwan";

const CREDIBILITY_ITEMS = [
  "24+ REST APIs shipped",
  "3.90 GPA · UPNVJ",
  "~20 Brand partners",
  "EBIFEST 3rd Place",
  "GenBi Awardee",
];

const CORE_STACK = [
  "Next.js 16",
  "React 19",
  "TypeScript",
  "Node.js",
  "PostgreSQL",
  "Prisma 6.19",
  "Tailwind CSS v4",
  "SwiftUI",
];

const MANIFESTO_SENTENCES = [
  "Final-year Informatics undergraduate at UPN \"Veteran\" Jakarta with a 3.90 GPA.",
  "I engineer production web systems using Next.js 16, React 19, TypeScript, Node.js, and PostgreSQL.",
  "Translating Figma prototypes and structured PRD/ERD specs into atomic, reliable software.",
];

const MANIFESTO_WORDS = MANIFESTO_SENTENCES.join(" ").split(" ");

/** The one primary action (CV) plus its partner (email), repeated in hero, after work and in the footer. */
function PrimaryCtas({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      <a
        href={PROFILE.cvUrl}
        download="CV-Muhamad-Najwan.pdf"
        className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-foreground bg-foreground text-background text-sm font-medium hover:bg-transparent hover:text-foreground transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Download className="w-4 h-4" strokeWidth={1.75} />
        <span>Download CV</span>
      </a>
      <a
        href={`mailto:${PROFILE.email}`}
        className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-white/20 text-sm font-medium text-foreground hover:border-foreground transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Mail className="w-4 h-4" strokeWidth={1.75} />
        <span>Email me</span>
      </a>
    </div>
  );
}

const SWATCHES = [
  {
    id: "graphite",
    name: "Graphite base",
    hex: "#111113",
    bg: "var(--background)",
    fg: "var(--foreground)",
    tall: true,
    bordered: true,
  },
  {
    id: "orange",
    name: "Switch orange",
    hex: "#EC6426",
    bg: "var(--accent-orange)",
    fg: "var(--background)",
    tall: false,
    bordered: false,
  },
  {
    id: "pink",
    name: "Console pink",
    hex: "#E4A5CA",
    bg: "var(--accent-pink)",
    fg: "var(--background)",
    tall: false,
    bordered: false,
  },
  {
    id: "amber",
    name: "Terminal amber",
    hex: "#F8A91F",
    bg: "var(--gold)",
    fg: "var(--background)",
    tall: true,
    bordered: false,
  },
] as const;

export function PortfolioApp() {
  const [commandOpen, setCommandOpen] = useState(false);
  const [displayName, setDisplayName] = useState(DEFAULT_DISPLAY_NAME);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(DEFAULT_DISPLAY_NAME);

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [githubData, setGithubData] = useState<GitHubPayload | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const manifestoRef = useRef<HTMLElement>(null);
  const manifestoTextRef = useRef<HTMLHeadingElement>(null);

  const flagshipProjects = PROJECTS.slice(0, 5);
  const additionalProjects = PROJECTS.slice(5);

  // Restore locally edited display name
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DISPLAY_NAME_KEY);
      if (saved && saved.trim().length > 0) {
        const clean = saved.trim();
        setDisplayName(clean);
        setDraftName(clean);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Fetch GitHub @Jayflux live stats (with CV fallback)
  useEffect(() => {
    let active = true;
    fetch("/api/github")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: GitHubPayload | null) => {
        if (active && data) setGithubData(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Manifesto: each word rises from dim to lit. With a mouse/trackpad it follows
  // the scroll (and scrolling back dims it again); on touch screens a flick often
  // stops half-way, so there it plays through once when the section comes in.
  useEffect(() => {
    const section = manifestoRef.current;
    const text = manifestoTextRef.current;
    if (!section || !text || prefersReducedMotion()) return;

    if (window.matchMedia("(hover: none)").matches) {
      const io = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          text.classList.add("is-played");
          text.style.setProperty("--p", "1");
          io.disconnect();
        },
        { rootMargin: "0px 0px -25% 0px" }
      );
      io.observe(section);
      return () => io.disconnect();
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = text.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the text's top sits at 85% of the viewport, 1 once it reaches 35%.
      const p = (vh * 0.85 - rect.top) / (vh * 0.5);
      text.style.setProperty("--p", String(Math.max(0, Math.min(1, p))));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Scroll reveal: [data-reveal] items rise out of a soft blur once they are well
  // inside the viewport, staggered left-to-right / top-to-bottom. Anything already
  // on screen at load is never hidden, and reduced motion skips it entirely.
  useEffect(() => {
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) return;
    const root = document.documentElement;
    const items = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]")
    );
    const vh = window.innerHeight;
    const pending = items.filter((el) => {
      const inView = el.getBoundingClientRect().top < vh;
      if (inView) el.classList.add("rv-in");
      return !inView;
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top ||
              a.boundingClientRect.left - b.boundingClientRect.left
          )
          .forEach((e, k) => {
            const el = e.target as HTMLElement;
            el.style.setProperty("--rv-i", String(k));
            el.classList.add("rv-in");
            io.unobserve(el);
          });
      },
      { rootMargin: "0px 0px -18% 0px", threshold: 0 }
    );

    root.classList.add("rv-ready");
    pending.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      root.classList.remove("rv-ready");
    };
  }, []);

  // Focus inline name input when editing
  useEffect(() => {
    if (editingName) {
      nameInputRef.current?.focus();
      nameInputRef.current?.select();
    }
  }, [editingName]);

  const commitDisplayName = () => {
    const clean = draftName.trim().slice(0, 24) || DEFAULT_DISPLAY_NAME;
    setDisplayName(clean);
    setDraftName(clean);
    setEditingName(false);
    try {
      localStorage.setItem(DISPLAY_NAME_KEY, clean);
    } catch {
      // ignore storage errors
    }
  };

  const scrollToSection = useCallback((id: ConsoleTargetSection | string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }, []);

  const copyValue = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr));
    }, 1500);
  };

  const githubStatusLabel =
    githubData?.source === "github-graphql"
      ? `${githubData.totalContributions ?? 0} contributions (${PROFILE.handle})`
      : githubData?.source === "github-rest"
      ? `${githubData.publicRepos ?? 0} public repos (${PROFILE.handle})`
      : `CV baseline (${PROFILE.handle})`;

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-accent-pink selection:text-background flex flex-col">
      <Navbar onOpenCommand={() => setCommandOpen(true)} />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
      />

      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* 1. Hero / Index */}
        <div className="relative isolate">
        <KeycapField />
        <section
          id="home"
          className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-8 pt-10 sm:pt-12 pb-12 sm:pb-16 flex flex-col items-center"
        >
          <div className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground mb-4">
            <span className="h-2 w-2 rounded-full bg-success" />
            <span>Available for work · Jakarta, ID (GMT+7)</span>
          </div>

          <h1 className="font-display text-center text-[2.5rem] sm:text-6xl leading-[1.02] tracking-[-0.035em] text-foreground">
            <span>Hi, I&apos;m </span>
            {editingName ? (
              <input
                ref={nameInputRef}
                type="text"
                value={draftName}
                maxLength={24}
                aria-label="Edit local display name"
                onChange={(e) => setDraftName(e.target.value)}
                onBlur={commitDisplayName}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    commitDisplayName();
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    setDraftName(displayName);
                    setEditingName(false);
                  }
                }}
                style={{ width: `${Math.max(4, draftName.length + 1)}ch` }}
                className="inline-block bg-transparent text-accent-pink border-b-2 border-accent-pink text-center focus:outline-none"
              />
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDraftName(displayName);
                  setEditingName(true);
                }}
                title="Click to customize display name locally"
                aria-label={`Display name ${displayName}. Click to edit locally.`}
                className="text-accent-pink underline decoration-accent-pink/80 decoration-2 underline-offset-[6px] hover:decoration-accent-pink cursor-text focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded"
              >
                {displayName}
              </button>
            )}
            <span>,</span>
            <span className="block text-subtle-foreground italic">
              full-stack engineer.
            </span>
          </h1>

          <p className="mt-4 text-center text-sm sm:text-base text-muted-foreground max-w-xl text-pretty">
            I build production web systems from Figma to PostgreSQL with
            Next.js, TypeScript and Node.js, plus native macOS apps.
            Final-year Informatics at UPNVJ.
          </p>

          <PrimaryCtas className="mt-6 justify-center" />

          <div className="mt-8 w-full max-w-[1040px]">
            <PortfolioConsole
              displayName={displayName}
              onNavigateSection={scrollToSection}
            />
          </div>

          <div className="mt-8 flex items-center gap-6 font-mono text-xs">
            <a
              href="#work"
              className="inline-flex items-center gap-2 text-foreground-dim hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded px-2 py-1"
            >
              <span>Selected work</span>
              <ArrowDown className="w-4 h-4" strokeWidth={1.5} />
            </a>
            <a
              href="#about"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded px-2 py-1"
            >
              <span>Manifesto</span>
              <ArrowDown className="w-4 h-4" strokeWidth={1.5} />
            </a>
          </div>
        </section>
        </div>

        {/* Calm Static Credibility Strip */}
        <div
          aria-label="Engineering milestones"
          className="border-y border-white/[0.08] bg-surface"
        >
          <div className="mx-auto max-w-[1320px] px-4 sm:px-8 py-4 flex flex-wrap items-center justify-center sm:justify-between gap-x-6 gap-y-2 font-mono text-xs text-muted-foreground tabular-nums">
            {CREDIBILITY_ITEMS.map((item, idx) => (
              <span key={item} className="inline-flex items-center gap-6">
                <span>{item}</span>
                {idx < CREDIBILITY_ITEMS.length - 1 && (
                  <span aria-hidden="true" className="hidden sm:inline text-white/25">
                    ·
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>

        {/* 2. Manifesto (#about) */}
        <section
          id="about"
          ref={manifestoRef}
          className="scroll-mt-16 min-h-[80vh] py-20 sm:py-28 border-b border-white/[0.08] flex items-center"
        >
          <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-8 flex flex-col justify-between gap-12">
            <div className="font-mono text-xs text-subtle-foreground">
              01 / Manifesto
            </div>

            <h2
              ref={manifestoTextRef}
              aria-label={MANIFESTO_SENTENCES.join(" ")}
              style={{ "--n": MANIFESTO_WORDS.length } as React.CSSProperties}
              className="manifesto-words font-display max-w-5xl text-[2rem] sm:text-5xl lg:text-[3.75rem] tracking-[-0.03em] leading-[1.08] text-foreground"
            >
              {MANIFESTO_WORDS.map((word, idx) => (
                <span
                  key={idx}
                  aria-hidden="true"
                  className="w"
                  style={{ "--i": idx } as React.CSSProperties}
                >
                  {word}
                  {idx < MANIFESTO_WORDS.length - 1 ? " " : ""}
                </span>
              ))}
            </h2>

            <div className="pt-8 border-t border-white/[0.08] grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-7">
                <div className="font-mono text-xs text-subtle-foreground mb-3">
                  Core stack &amp; tools
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
                  {CORE_STACK.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-2 text-sm text-foreground-soft"
                    >
                      <TechIcon
                        name={item}
                        className="w-4 h-4 shrink-0 text-muted-foreground"
                      />
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-3 gap-4">
                {PROFILE.stats.map((stat) => (
                  <div
                    key={stat.label}
                    data-reveal
                    className="rounded-xl border border-white/[0.09] bg-surface p-4"
                  >
                    <div className="text-2xl sm:text-3xl font-medium font-mono tabular-nums text-foreground">
                      {stat.value}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Career Timeline / Work Experience (#journey) */}
        <section
          id="journey"
          className="scroll-mt-16 py-20 sm:py-28 border-b border-white/[0.08]"
        >
          <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="font-mono text-xs text-subtle-foreground">
                02 / Career timeline
              </div>
              <h2
                data-reveal
                className="font-display text-4xl sm:text-6xl tracking-[-0.035em] md:text-right"
              >
                <span className="text-foreground">Work </span>
                <span className="text-subtle-foreground italic">Experience</span>
              </h2>
            </div>

            {/* Alternating Spine Timeline */}
            <div className="max-w-5xl mx-auto mt-16 relative">
              <div
                aria-hidden="true"
                className="hidden md:block absolute left-1/2 top-2 bottom-2 w-px border-r border-dashed border-white/15 -translate-x-1/2"
              />

              <div className="space-y-10 md:space-y-12 border-l border-dashed border-white/15 pl-6 md:border-l-0 md:pl-0">
                {EXPERIENCES.map((exp, idx) => {
                  const isLeft = idx % 2 === 0;
                  const isOngoing = exp.duration === "Ongoing";

                  return (
                    <div
                      key={exp.id}
                      data-reveal
                      className="relative grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-0 items-start"
                    >
                      {/* Center Bullseye Node (Desktop) */}
                      <div
                        aria-hidden="true"
                        className="hidden md:flex absolute left-1/2 top-2 -translate-x-1/2 w-5 h-5 rounded-full border border-white/30 bg-background items-center justify-center z-10"
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{
                            backgroundColor: isOngoing
                            ? "var(--accent-orange)"
                            : "var(--muted-foreground)",
                          }}
                        />
                      </div>

                      {/* Mobile Left Rail Dot */}
                      <div
                        aria-hidden="true"
                        className="md:hidden absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full border border-background"
                        style={{
                          backgroundColor: isOngoing
                            ? "var(--accent-orange)"
                            : "var(--muted-foreground)",
                        }}
                      />

                      <div
                        className={
                          isLeft
                            ? "md:col-start-1 md:pr-12 md:text-right"
                            : "md:col-start-2 md:pl-12 md:text-left"
                        }
                      >
                        <div className="font-mono text-xs text-muted-foreground tabular-nums">
                          {exp.period} · {exp.duration}
                        </div>
                        <h3 className="mt-2 text-xl sm:text-2xl font-medium text-foreground">
                          {exp.role}
                        </h3>
                        <div className="mt-1 text-sm text-accent-pink">
                          {exp.organization} · {exp.location}
                        </div>
                        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                          {exp.summary}
                        </p>

                        {idx === 0 && (
                          <div className="mt-4 pt-4 border-t border-white/[0.08] space-y-2">
                            <div className="font-mono text-xs text-subtle-foreground">
                              Shipped deliverables
                            </div>
                            <ul className="space-y-1.5 text-xs text-foreground-dim leading-relaxed">
                              {exp.highlights.slice(0, 3).map((hl) => (
                                <li key={hl}>{hl}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-16 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="font-mono text-xs text-muted-foreground">
                Education · {EDUCATION.degree} — {EDUCATION.institution} (
                {EDUCATION.period} · GPA {EDUCATION.gpa})
              </div>
              <div className="flex items-center gap-6">
                <a
                  href={PROFILE.cvUrl}
                  download="CV-Muhamad-Najwan.pdf"
                  className="inline-flex items-center gap-2 font-mono text-xs text-foreground-dim hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded"
                >
                  <Download className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                  <span>Download CV</span>
                </a>
                <div className="text-2xl font-semibold tracking-tight text-foreground">
                  <span>najwan</span>
                  <span className="text-accent-orange">.</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Selected Work Showcase (#work — Sticky Stacking Deck) */}
        <section id="work" className="relative scroll-mt-16">
          {/* Work index: the whole list at a glance, each row jumps to its stage */}
          <div className="border-t border-white/[0.08] py-20 sm:py-24">
            <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="font-mono text-xs text-subtle-foreground">
                  03 / Selected work
                </div>
                <div data-reveal className="md:text-right">
                  <h2 className="font-display text-4xl sm:text-6xl tracking-[-0.035em]">
                    <span className="text-foreground">Selected </span>
                    <span className="text-subtle-foreground italic">Work</span>
                  </h2>
                  <p className="mt-3 font-mono text-xs sm:text-[13px] leading-relaxed text-muted-foreground max-w-[56ch] md:ml-auto">
                    Five projects at a glance: what I did, where it stands, and
                    when. Jump to one, or scroll through them in order.
                  </p>
                </div>
              </div>

              <ol className="mt-12 border-t border-white/[0.08]">
                {flagshipProjects.map((proj, idx) => (
                  <li
                    key={proj.id}
                    data-reveal
                    className="border-b border-white/[0.08]"
                  >
                    <a
                      href={`#work-stage-${idx}`}
                      className="group grid grid-cols-[2.5rem_1fr_auto] sm:grid-cols-12 gap-x-4 gap-y-1 items-baseline py-5 px-3 -mx-3 rounded-lg hover:bg-surface transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      <span className="sm:col-span-1 font-mono text-xs tabular-nums text-subtle-foreground group-hover:text-accent-pink transition-colors">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="sm:col-span-5 font-display text-xl sm:text-2xl tracking-[-0.02em] text-foreground">
                        {proj.title}
                      </span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="go-arrow sm:hidden w-4 h-4 text-accent-pink rotate-90"
                        strokeWidth={1.5}
                      />
                      <span className="col-start-2 sm:col-start-auto sm:col-span-3 font-mono text-xs text-muted-foreground">
                        {proj.role ?? proj.category}
                      </span>
                      <span className="col-start-2 sm:col-start-auto sm:col-span-3 flex items-center sm:justify-end gap-3 font-mono text-xs tabular-nums text-subtle-foreground">
                        {proj.status && (
                          <span className="inline-flex items-center gap-1.5 text-foreground-dim">
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${
                                proj.status === "Live"
                                  ? "bg-success"
                                  : "bg-gold"
                              }`}
                            />
                            {proj.status}
                          </span>
                        )}
                        <span>{proj.period}</span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="go-arrow hidden sm:block w-4 h-4 text-accent-pink rotate-90"
                          strokeWidth={1.5}
                        />
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {flagshipProjects.map((proj, idx) => {
            const bgClass = idx % 2 === 0 ? "bg-background" : "bg-surface";
            const shots = proj.screenshots || [];
            const primaryShot = shots[0]?.src || proj.videoPoster || null;
            const secondaryShot = shots[1]?.src || null;
            const indexLabel = `${String(idx + 1).padStart(2, "0")} / ${String(
              flagshipProjects.length
            ).padStart(2, "0")}`;

            const nextTargetId =
              idx < flagshipProjects.length - 1
                ? `work-stage-${idx + 1}`
                : "specs";
            const nextLabel =
              idx < flagshipProjects.length - 1
                ? "Next work"
                : "Foundation & specs";

            return (
              <React.Fragment key={proj.id}>
              {/* Anchor target in normal flow: a sticky element reports its stuck
                  position, so jumping to the article itself can land short. */}
              <div
                id={`work-stage-${idx}`}
                aria-hidden="true"
                className="scroll-mt-16 lg:scroll-mt-[61px]"
              />
              <article
                aria-label={proj.title}
                style={{ zIndex: 10 + idx }}
                className={`relative scroll-mt-16 lg:sticky lg:top-[61px] lg:h-[calc(100vh-61px)] border-t border-white/12 ${bgClass} flex flex-col lg:flex-row`}
              >
                {/* Left Sidebar (38%) */}
                <div className="lg:w-[38%] flex flex-col justify-between p-6 sm:p-10 lg:p-12 border-b lg:border-b-0 lg:border-r border-white/[0.08]">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-semibold tracking-tight text-foreground">
                        najwan<span className="text-accent-orange">.</span>
                      </span>
                      <span className="font-mono text-xs tabular-nums text-subtle-foreground">
                        {indexLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <a
                        href="#work"
                        className="hover:text-foreground transition-colors"
                      >
                        All work
                      </a>
                      <a
                        href="#contact"
                        className="hover:text-foreground transition-colors"
                      >
                        Contact
                      </a>
                    </div>
                  </div>

                  <div className="py-6 lg:py-0">
                    <h3 className="font-display text-3xl sm:text-[2.75rem] leading-[1.05] tracking-[-0.03em] text-foreground">
                      {proj.title}
                    </h3>
                    <div className="mt-2 font-mono text-xs text-accent-pink">
                      {proj.category}
                    </div>
                    <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
                      {proj.role && (
                        <div className="flex gap-1.5">
                          <dt className="text-subtle-foreground">Role</dt>
                          <dd className="text-foreground-dim">{proj.role}</dd>
                        </div>
                      )}
                      {proj.status && (
                        <div className="flex gap-1.5">
                          <dt className="text-subtle-foreground">Status</dt>
                          <dd className="text-foreground-dim">{proj.status}</dd>
                        </div>
                      )}
                    </dl>
                    <p className="mt-4 text-sm sm:text-base text-muted-foreground leading-relaxed">
                      {proj.description}
                    </p>

                    <ul className="mt-4 space-y-1.5 text-xs sm:text-sm text-foreground-dim">
                      {proj.highlights.slice(0, 2).map((hl) => (
                        <li key={hl} className="leading-relaxed">
                          — {hl}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5">
                      <div className="font-mono text-xs text-subtle-foreground mb-2">
                        Tech used
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {proj.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-white/10 bg-card font-mono text-xs text-foreground-dim"
                          >
                            <TechIcon
                              name={tag}
                              className="w-4 h-4 shrink-0 text-muted-foreground"
                            />
                            <span>{tag}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(proj)}
                        className="inline-flex items-center gap-2 rounded-lg bg-foreground text-background px-4 py-2 text-sm font-medium hover:bg-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                      >
                        <span>
                          {proj.videoSrc
                            ? proj.videoLabel
                              ? `Watch ${proj.videoLabel.toLowerCase()}`
                              : "Watch demo"
                            : "Inspect gallery"}
                        </span>
                      </button>

                      {proj.url && (
                        <a
                          href={proj.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-card px-4 py-2 text-sm text-foreground hover:border-white/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                        >
                          <span>Visit site</span>
                          <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 font-mono text-xs text-muted-foreground tabular-nums">
                    <span>
                      {proj.period} · {proj.metricValue}
                    </span>
                    <a
                      href={`#${nextTargetId}`}
                      className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
                    >
                      <span>{nextLabel}</span>
                      <ArrowDown className="w-4 h-4" strokeWidth={1.5} />
                    </a>
                  </div>
                </div>

                {/* Right Visual Canvas (62%) */}
                <div className="lg:w-[62%] bg-surface-2 p-6 sm:p-10 lg:p-12 flex items-center justify-center overflow-hidden">
                  {proj.videoSrc && shots.length === 0 ? (
                    <div className="w-full max-w-4xl">
                      <div className="rounded-xl border border-white/12 bg-black overflow-hidden shadow-2xl">
                        <video
                          controls
                          playsInline
                          preload="metadata"
                          poster={proj.videoPoster}
                          src={proj.videoSrc}
                          aria-label={`${proj.title} ${proj.videoLabel || "demo video"}`}
                          className="w-full aspect-video max-h-[65vh] object-contain bg-black"
                        />
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelectedProject(proj)}
                      aria-label={`Inspect ${proj.title}`}
                      className="group relative w-full max-w-4xl text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-xl"
                    >
                      {secondaryShot && primaryShot ? (
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                          <div className="relative sm:col-span-7 rounded-xl border border-white/12 bg-background overflow-hidden shadow-2xl">
                            <img
                              src={primaryShot}
                              alt={shots[0]?.caption || proj.title}
                              className="w-full aspect-[16/10] object-cover object-top"
                            />
                            {proj.videoSrc && (
                              <span className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/40 transition-colors">
                                <span className="w-12 h-12 rounded-full bg-foreground text-background flex items-center justify-center">
                                  <Play
                                    className="w-4 h-4 fill-current ml-0.5"
                                    strokeWidth={1.5}
                                  />
                                </span>
                              </span>
                            )}
                          </div>
                          <div className="sm:col-span-5 rounded-xl border border-white/12 bg-background overflow-hidden shadow-2xl">
                            <img
                              src={secondaryShot}
                              alt={shots[1]?.caption || proj.title}
                              className="w-full aspect-[16/10] object-cover object-top"
                            />
                          </div>
                        </div>
                      ) : (
                        primaryShot && (
                          <div className="relative rounded-xl border border-white/12 bg-background overflow-hidden shadow-2xl">
                            <img
                              src={primaryShot}
                              alt={shots[0]?.caption || proj.title}
                              className="w-full max-h-[65vh] object-cover object-top"
                            />
                            {proj.videoSrc && (
                              <span className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/40 transition-colors">
                                <span className="w-12 h-12 rounded-full bg-foreground text-background flex items-center justify-center">
                                  <Play
                                    className="w-4 h-4 fill-current ml-0.5"
                                    strokeWidth={1.5}
                                  />
                                </span>
                              </span>
                            )}
                          </div>
                        )
                      )}
                    </button>
                  )}
                </div>
              </article>
              </React.Fragment>
            );
          })}

          {/* Additional Shipped Systems Strip */}
          <div className="relative z-20 bg-background border-t border-white/[0.08] py-16">
            <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="font-mono text-xs text-subtle-foreground">
                  Additional shipped systems
                </div>
                <Link
                  href="/archive"
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-accent-pink hover:underline"
                >
                  <span>View full archive</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
              </div>

              <ul className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {additionalProjects.map((proj) => (
                  <li key={proj.id} data-reveal>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(proj)}
                    className="w-full py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center text-left hover:bg-surface px-3 -mx-3 rounded-lg transition-colors cursor-pointer"
                  >
                    <span className="sm:col-span-5 text-sm font-medium text-foreground">
                      {proj.title}
                    </span>
                    <span className="sm:col-span-3 font-mono text-xs text-muted-foreground">
                      {proj.role ?? proj.category}
                    </span>
                    <span className="sm:col-span-2 font-mono text-xs text-foreground-dim tabular-nums">
                      {proj.metricValue}
                    </span>
                    <span className="sm:col-span-2 font-mono text-xs text-subtle-foreground sm:text-right tabular-nums">
                      {proj.period}
                    </span>
                  </button>
                  </li>
                ))}
              </ul>

              {/* CTA right after the work, while interest is highest */}
              <div
                data-reveal
                className="mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              >
                <p className="font-display text-2xl sm:text-3xl tracking-[-0.02em] text-foreground">
                  Like what you see?{" "}
                  <span className="text-subtle-foreground italic">
                    Let&apos;s talk.
                  </span>
                </p>
                <PrimaryCtas />
              </div>
            </div>
          </div>
        </section>

        {/* 5. Foundation & Specs (#specs — 48% / 52% Split) */}
        <section
          id="specs"
          className="scroll-mt-16 border-t border-white/[0.08] grid grid-cols-1 lg:grid-cols-12"
        >
          {/* Left Panel: Staggered Color Swatches */}
          <div className="lg:col-span-6 bg-surface p-6 sm:p-10 lg:p-16 border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col justify-center">
            <div className="font-mono text-xs text-subtle-foreground mb-8">
              04 / Core palette &amp; specs
            </div>

            <div className="max-w-lg grid grid-cols-2 gap-4">
              {/* Column 1 */}
              <div className="space-y-4">
                {[SWATCHES[0], SWATCHES[1]].map((sw) => {
                  const isCopied = copiedKey === `swatch-${sw.id}`;
                  return (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => copyValue(sw.hex, `swatch-${sw.id}`)}
                      style={{ backgroundColor: sw.bg, color: sw.fg }}
                      className={`w-full ${
                        sw.tall ? "h-48 sm:h-56" : "h-32 sm:h-36"
                      } rounded-2xl ${
                        sw.bordered ? "border border-white/12" : ""
                      } p-4 flex flex-col justify-end text-left transition-opacity duration-200 hover:opacity-90 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold`}
                    >
                      <span className="font-mono text-xs opacity-80">
                        {sw.name}
                      </span>
                      <span className="font-mono text-sm font-medium tabular-nums">
                        {isCopied ? "Copied" : sw.hex}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Column 2 */}
              <div className="space-y-4">
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pb-1">
                  Anodized dark graphite surfaces paired with hardware switch
                  accents keep navigation quiet while spotlighting real shipped
                  work.
                </p>

                {[SWATCHES[2], SWATCHES[3]].map((sw) => {
                  const isCopied = copiedKey === `swatch-${sw.id}`;
                  return (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => copyValue(sw.hex, `swatch-${sw.id}`)}
                      style={{ backgroundColor: sw.bg, color: sw.fg }}
                      className={`w-full ${
                        sw.tall ? "h-48 sm:h-56" : "h-32 sm:h-36"
                      } rounded-2xl p-4 flex flex-col justify-end text-left transition-opacity duration-200 hover:opacity-90 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold`}
                    >
                      <span className="font-mono text-xs opacity-80">
                        {sw.name}
                      </span>
                      <span className="font-mono text-sm font-medium tabular-nums">
                        {isCopied ? "Copied" : sw.hex}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Panel: Typography & Credentials */}
          <div className="lg:col-span-6 bg-background p-6 sm:p-10 lg:p-16 relative overflow-hidden flex flex-col justify-between gap-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 w-96 h-96 rounded-full border border-white/[0.05]"
            />

            <div className="relative z-10 space-y-6">
              <h2
                data-reveal
                className="font-display text-4xl sm:text-5xl tracking-[-0.035em] text-foreground"
              >
                Typography &amp; Credentials
              </h2>
              <p className="max-w-md text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Headlines are set in Newsreader for an editorial voice,
                interface copy in Inter for legible hierarchy, and JetBrains
                Mono carries API figures and metadata. Courier New lives inside
                the console display.
              </p>

              <div className="border-t border-white/[0.08] pt-5">
                <div className="font-mono text-xs text-subtle-foreground">
                  Newsreader — Display headings
                </div>
                <div className="mt-1.5 font-display text-3xl sm:text-4xl tracking-[-0.03em] text-foreground">
                  From Figma to <span className="italic">PostgreSQL</span>
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-5">
                <div className="font-mono text-xs text-subtle-foreground">
                  Inter — Interface &amp; body
                </div>
                <div className="mt-1.5 text-2xl sm:text-3xl font-medium tracking-tight text-foreground">
                  Full-Stack Engineer
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-5">
                <div className="font-mono text-xs text-subtle-foreground">
                  JetBrains Mono — Primary stack
                </div>
                <div className="mt-1.5 text-base sm:text-xl font-mono text-cream">
                  Next.js 16 / TypeScript / PostgreSQL
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-xs text-subtle-foreground">
                    Awards, Certifications &amp; GitHub
                  </span>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {githubStatusLabel}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {CREDENTIALS.slice(0, 4).map((cred) => (
                    <div
                      key={cred.id}
                      className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-xs"
                    >
                      <span className="text-foreground font-medium">
                        {cred.title}
                      </span>
                      <span className="font-mono text-subtle-foreground shrink-0">
                        {cred.issuer}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative z-10 border-t border-white/[0.08] pt-4 flex items-center justify-between font-mono text-xs text-subtle-foreground">
              <span>Foundation &amp; specs</span>
              <span className="text-foreground font-semibold">
                najwan<span className="text-accent-orange">.</span>
              </span>
            </div>
          </div>
        </section>

        {/* 6. Contact & Footer (#contact — Framed Swiss CTA Card) */}
        <footer
          id="contact"
          className="scroll-mt-16 border-t border-white/[0.08] bg-background py-20 sm:py-28"
        >
          <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-12">
              <div className="md:col-span-6">
                <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                  <span>najwan</span>
                  <span className="text-accent-orange">.</span>
                </div>
                <div className="mt-2 font-mono text-xs text-subtle-foreground">
                  {PROFILE.location}
                </div>
              </div>

              <nav
                aria-label="Footer"
                className="md:col-span-6 flex flex-col items-start md:items-end space-y-2 text-base sm:text-lg text-muted-foreground"
              >
                <a
                  href="#home"
                  className="hover:text-foreground transition-colors"
                >
                  Index
                </a>
                <a
                  href="#about"
                  className="hover:text-foreground transition-colors"
                >
                  Manifesto
                </a>
                <a
                  href="#journey"
                  className="hover:text-foreground transition-colors"
                >
                  Journey
                </a>
                <a
                  href="#work"
                  className="hover:text-foreground transition-colors"
                >
                  Work
                </a>
                <a
                  href="#specs"
                  className="hover:text-foreground transition-colors"
                >
                  Specs
                </a>
                <Link
                  href="/archive"
                  className="hover:text-foreground transition-colors"
                >
                  Archive
                </Link>
              </nav>
            </div>

            {/* Framed CTA Card with 4-Dot Side Rail */}
            <div
              data-reveal
              className="relative rounded-2xl border border-white/15 bg-surface p-6 sm:p-10 lg:p-12"
            >
              <div
                aria-hidden="true"
                className="hidden sm:flex flex-col gap-1.5 px-1.5 py-2.5 rounded-full border border-white/15 bg-background absolute -left-3 top-1/2 -translate-y-1/2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-accent-orange" />
                <span className="w-1.5 h-1.5 rounded-full bg-subtle-foreground" />
                <span className="w-1.5 h-1.5 rounded-full bg-subtle-foreground" />
                <span className="w-1.5 h-1.5 rounded-full bg-subtle-foreground" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7">
                  <div className="font-mono text-xs text-subtle-foreground">
                    Work inquiries &amp; collaboration
                  </div>
                  <h2 className="font-display mt-3 text-4xl sm:text-6xl tracking-[-0.035em] leading-[1.02]">
                    <span className="text-foreground">Hiring, or have</span>
                    <br />
                    <span className="text-subtle-foreground italic">a project in mind?</span>
                  </h2>
                  <p className="mt-4 text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed">
                    Looking for a full-stack engineer to build web platforms,
                    REST APIs, or product interfaces? Grab my CV or drop me a
                    line.
                  </p>

                  <PrimaryCtas className="mt-6" />

                  <div className="mt-6 pt-5 border-t border-white/[0.08] flex flex-wrap items-center gap-6 text-sm text-foreground-dim">
                    <a
                      href={PROFILE.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 hover:text-white transition-colors"
                    >
                      <GithubIcon className="w-4 h-4 text-muted-foreground" />
                      <span>GitHub</span>
                      <ArrowUpRight className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                    </a>
                    <a
                      href={PROFILE.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 hover:text-white transition-colors"
                    >
                      <LinkedinIcon className="w-4 h-4 text-muted-foreground" />
                      <span>LinkedIn</span>
                      <ArrowUpRight className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                    </a>
                    <Link
                      href="/archive"
                      className="inline-flex items-center gap-2 hover:text-white transition-colors"
                    >
                      <FileText className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                      <span>Archive</span>
                      <ArrowUpRight className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5 lg:text-right space-y-6">
                  <div>
                    <div className="font-mono text-xs text-subtle-foreground mb-1">
                      Direct line
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue(PROFILE.phone, "phone")}
                      className="inline-flex items-center gap-2.5 font-mono text-lg sm:text-2xl font-medium tabular-nums text-foreground hover:text-accent-pink transition-colors cursor-pointer"
                    >
                      <span>
                        {copiedKey === "phone" ? "Copied" : PROFILE.phone}
                      </span>
                      {copiedKey === "phone" ? (
                        <Check className="w-4 h-4 text-success" strokeWidth={1.5} />
                      ) : (
                        <Copy className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                      )}
                    </button>
                  </div>

                  <div>
                    <div className="font-mono text-xs text-subtle-foreground mb-1">
                      Email address
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue(PROFILE.email, "email")}
                      className="inline-flex items-center gap-2.5 text-lg sm:text-2xl font-medium text-foreground underline decoration-accent-pink decoration-2 underline-offset-[6px] hover:text-accent-pink transition-colors break-all cursor-pointer text-left lg:text-right"
                    >
                      <span>
                        {copiedKey === "email" ? "Copied" : PROFILE.email}
                      </span>
                      {copiedKey === "email" ? (
                        <Check className="w-4 h-4 text-success shrink-0" strokeWidth={1.5} />
                      ) : (
                        <Copy className="w-4 h-4 text-muted-foreground shrink-0" strokeWidth={1.5} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12 text-center font-mono text-xs text-subtle-foreground">
              © 2026 {PROFILE.fullName} · {PROFILE.brand}
            </div>
          </div>
        </footer>
      </main>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
