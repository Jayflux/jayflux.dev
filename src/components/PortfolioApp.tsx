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
  CAPABILITIES,
  CREDENTIALS,
  EDUCATION,
  EXPERIENCES,
  FOCUS_AREAS,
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
import { AutomationPlate } from "./AutomationPlate";
import { useTheme } from "./ThemeProvider";

const DISPLAY_NAME = "Najwan";

const CORE_STACK = [
  "Next.js 16",
  "React",
  "TypeScript",
  "Node.js",
  "Laravel",
  "Filament",
  "Python",
  "Dart",
  "Flutter",
  "Hive (Flutter)",
  "C++",
  "C",
  "PostgreSQL",
  "MySQL",
  "Supabase",
  "Prisma 6.19",
  "RabbitMQ",
  "Tailwind CSS v4",
  "SwiftUI",
  "Figma",
  "Claude Code",
  "Antigravity",
  "T3 Code",
  "Codex",
];

const MANIFESTO_SENTENCES = [
  "Final-year Informatics undergraduate at UPN \"Veteran\" Jakarta with a 3.90 GPA.",
  "I engineer production web systems using Next.js 16, React, TypeScript, Node.js, and PostgreSQL.",
  "Translating Figma prototypes and structured PRD/ERD specs into atomic, reliable software.",
];

const MANIFESTO_WORDS = MANIFESTO_SENTENCES.join(" ").split(" ");

const CAPABILITY_PLATES: Array<{ src?: string; alt: string }> = [
  {
    src: "/tokyo/plate-fullstack.jpg",
    alt: "Painted Japanese studio pagoda cutaway illustrating full-stack web architecture",
  },
  {
    src: "/tokyo/plate-backend.jpg",
    alt: "Painted subterranean Fuji indigo vault with torii atomic gate illustrating backend data integrity",
  },
  {
    src: "/tokyo/plate-design.jpg",
    alt: "Painted Akko World Tour Tokyo keycaps beside architectural drafting geometry illustrating UI/UX craft",
  },
  {
    alt: "Animated painted Tokyo viaduct railway illustrating automated cron and dispatch pipelines",
  },
];

/** Primary action (Download CV) plus direct contact partner (Email me). */
function PrimaryCtas({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      <a
        href={PROFILE.cvUrl}
        download="CV-Muhamad-Najwan.pdf"
        className="inline-flex items-center gap-2 h-11 sm:h-10 px-4 rounded-lg border border-primary bg-primary text-primary-foreground text-sm font-medium hover:bg-transparent hover:text-foreground transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Download className="w-4 h-4" strokeWidth={1.5} />
        <span>Download CV</span>
      </a>
      <a
        href={`mailto:${PROFILE.email}`}
        className="inline-flex items-center gap-2 h-11 sm:h-10 px-4 rounded-lg border border-border-strong bg-surface/90 text-sm font-medium text-foreground hover:border-accent-pink hover:text-accent-pink transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Mail className="w-4 h-4" strokeWidth={1.5} />
        <span>Email me</span>
      </a>
    </div>
  );
}

export function PortfolioApp() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [githubData, setGithubData] = useState<GitHubPayload | null>(null);
  const [githubState, setGithubState] = useState<"loading" | "ready" | "fallback">(
    "loading"
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const manifestoRef = useRef<HTMLElement>(null);
  const manifestoTextRef = useRef<HTMLHeadingElement>(null);

  const flagshipProjects = PROJECTS.slice(0, 5);
  const additionalProjects = PROJECTS.slice(5);

  useEffect(() => {
    setMounted(true);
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

  // Fetch GitHub @Jayflux live stats (with explicit loading & resilient fallback)
  useEffect(() => {
    let active = true;
    fetch("/api/github")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: GitHubPayload | null) => {
        if (!active) return;
        if (data) {
          setGithubData(data);
          setGithubState(
            data.source === "cv-fallback" ? "fallback" : "ready"
          );
        } else {
          setGithubState("fallback");
        }
      })
      .catch(() => {
        if (active) setGithubState("fallback");
      });
    return () => {
      active = false;
    };
  }, []);

  // Manifesto: words light up progressively with scroll (plays once on touch)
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

  // Scroll reveal for below-the-fold elements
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
      { rootMargin: "0px 0px -16% 0px", threshold: 0 }
    );

    root.classList.add("rv-ready");
    pending.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      root.classList.remove("rv-ready");
    };
  }, []);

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

  const isDark = !mounted || resolvedTheme === "dark";

  const githubStatusLabel =
    githubState === "loading"
      ? `Loading GitHub (${PROFILE.handle})...`
      : githubData?.source === "github-graphql"
      ? `${githubData.totalContributions ?? 0} contributions (${PROFILE.handle})`
      : githubData?.source === "github-rest"
      ? `${githubData.publicRepos ?? 0} public repos (${PROFILE.handle})`
      : `CV baseline (${PROFILE.handle})`;

  return (
    <div className="min-h-screen text-foreground selection:bg-sakura-soft selection:text-[#14213d] flex flex-col">
      <Navbar onOpenCommand={() => setCommandOpen(true)} />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
      />

      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* 1. Painted Tokyo Hero Stage + Akko World Tour Tokyo Console */}
        <div className="relative isolate -mt-[60px] pt-[60px] overflow-hidden">
          {/* Full-bleed Nano Banana Painted Tokyo Backdrop (feathered seamlessly at bottom) */}
          <div
            aria-hidden="true"
            className="hero-painting-mask pointer-events-none absolute inset-0 z-0"
          >
            <img
              src="/tokyo/hero-yozakura.jpg"
              alt=""
              className={`absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-500 ${
                isDark ? "opacity-100" : "opacity-0"
              }`}
            />
            <img
              src="/tokyo/hero-dawn.jpg"
              alt=""
              className={`absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-500 ${
                isDark ? "opacity-0" : "opacity-100"
              }`}
            />
            {/* Restrained legibility wash behind the upper-center headline zone only */}
            <div
              className="absolute inset-x-0 top-0 h-[56%]"
              style={{
                background: isDark
                  ? "radial-gradient(62% 76% at 50% 24%, rgba(10, 17, 32, 0.72) 0%, rgba(10, 17, 32, 0.28) 64%, rgba(10, 17, 32, 0) 100%)"
                  : "radial-gradient(62% 76% at 50% 24%, rgba(246, 241, 236, 0.78) 0%, rgba(246, 241, 236, 0.34) 64%, rgba(246, 241, 236, 0) 100%)",
              }}
            />
          </div>

          {/* Interactive drifting Tokyo PBT keycaps & gentle sakura petals */}
          <KeycapField />

          <section
            id="home"
            className="relative z-10 mx-auto max-w-[1160px] px-4 sm:px-8 pt-3 sm:pt-4 pb-6 sm:pb-8 min-h-[calc(100svh-60px)] flex flex-col items-center justify-center"
          >
            <div className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground mb-2">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-success"
              />
              <span>Available for work · Jakarta, ID (GMT+7)</span>
            </div>

            <h1 className="font-display text-center text-[2.2rem] sm:text-5xl lg:text-[clamp(2.25rem,4vh+0.9rem,3.35rem)] leading-[1.02] tracking-[-0.035em] text-foreground">
              <span>Hi, I&apos;m </span>
              <span className="text-accent-pink">{DISPLAY_NAME}</span>
              <span>,</span>
              <span className="block text-muted-foreground mt-0.5">
                full-stack engineer
              </span>
            </h1>

            <p className="mt-2.5 text-center text-sm text-muted-foreground max-w-lg leading-relaxed text-pretty">
              I build production web systems from Figma to PostgreSQL with
              Next.js, TypeScript, and Node.js, plus native macOS apps.
              Final-year Informatics at UPNVJ.
            </p>

            <PrimaryCtas className="mt-3.5 justify-center" />

            <div className="mt-3.5 sm:mt-4 w-full max-w-[600px] lg:max-w-[min(620px,max(400px,calc((100svh-365px)*1.5)))] xl:max-w-[min(680px,max(420px,calc((100svh-370px)*1.5)))]">
              <PortfolioConsole
                displayName={DISPLAY_NAME}
                onNavigateSection={scrollToSection}
              />
            </div>
          </section>
        </div>

        {/* 2. Manifesto (#about) */}
        <section
          id="about"
          ref={manifestoRef}
          className="scroll-mt-16 min-h-[68vh] py-16 sm:py-20 border-y border-rule flex items-center"
        >
          <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-8 flex flex-col justify-between gap-10">
            <div className="font-mono text-xs text-subtle-foreground">
              01 / Manifesto
            </div>

            <h2
              ref={manifestoTextRef}
              aria-label={MANIFESTO_SENTENCES.join(" ")}
              style={{ "--n": MANIFESTO_WORDS.length } as React.CSSProperties}
              className="manifesto-words font-display max-w-4xl text-[1.85rem] sm:text-4xl lg:text-[3rem] tracking-[-0.03em] leading-[1.08] text-foreground"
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

            <div className="pt-8 border-t border-border grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-7">
                <div className="font-mono text-xs text-subtle-foreground mb-3">
                  Core stack &amp; tools
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  {CORE_STACK.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-2 text-sm text-foreground"
                    >
                      <TechIcon
                        name={item}
                        className="w-4 h-4 shrink-0 text-subtle-foreground"
                      />
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-3 gap-3 sm:gap-4">
                {PROFILE.stats.map((stat) => (
                  <div
                    key={stat.label}
                    data-reveal
                    className="rounded border border-rule bg-surface p-4"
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
          className="scroll-mt-16 py-16 sm:py-20 border-b border-rule"
        >
          <div className="mx-auto max-w-[1160px] px-4 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="font-mono text-xs text-subtle-foreground">
                02 / Career timeline
              </div>
              <h2
                data-reveal
                className="font-display text-3xl sm:text-5xl tracking-[-0.035em] md:text-right"
              >
                <span className="text-foreground">Work </span>
                <span className="text-muted-foreground">Experience</span>
              </h2>
            </div>

            {/* Alternating Station Spine */}
            <div className="max-w-5xl mx-auto mt-16 relative">
              <div
                aria-hidden="true"
                className="hidden md:block absolute left-1/2 top-2 bottom-2 w-px border-r border-dashed border-rule -translate-x-1/2"
              />

              <div className="space-y-10 md:space-y-14 border-l border-dashed border-rule pl-6 md:border-l-0 md:pl-0">
                {EXPERIENCES.map((exp, idx) => {
                  const isLeft = idx % 2 === 0;
                  const isOngoing = exp.duration === "Ongoing";
                  const stationNo = String(idx + 1).padStart(2, "0");

                  return (
                    <div
                      key={exp.id}
                      data-reveal
                      className="relative grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-0 items-start"
                    >
                      {/* Center Station Ring (Desktop) */}
                      <div
                        aria-hidden="true"
                        className="hidden md:flex absolute left-1/2 top-1.5 -translate-x-1/2 w-6 h-6 rounded-full border border-rule bg-background items-center justify-center z-10"
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{
                            backgroundColor: isOngoing
                              ? "var(--accent-torii)"
                              : "var(--accent-pink)",
                          }}
                        />
                      </div>

                      {/* Mobile Left Rail Node */}
                      <div
                        aria-hidden="true"
                        className="md:hidden absolute -left-7 top-2 w-2.5 h-2.5 rounded-full border border-background"
                        style={{
                          backgroundColor: isOngoing
                            ? "var(--accent-torii)"
                            : "var(--accent-pink)",
                        }}
                      />

                      <div
                        className={
                          isLeft
                            ? "md:col-start-1 md:pr-12 md:text-right"
                            : "md:col-start-2 md:pl-12 md:text-left"
                        }
                      >
                        <div className="font-mono text-xs text-subtle-foreground tabular-nums">
                          <span className="text-accent-pink mr-2">
                            /{stationNo}
                          </span>
                          {exp.period} · {exp.duration}
                        </div>
                        <h3 className="mt-2 font-display text-2xl sm:text-[1.75rem] leading-tight text-foreground">
                          {exp.role}
                        </h3>
                        <div className="mt-1 font-mono text-xs text-accent-pink">
                          {exp.organization} · {exp.location}
                        </div>
                        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                          {exp.summary}
                        </p>

                        {idx === 0 && (
                          <div className="mt-4 pt-4 border-t border-border space-y-2">
                            <div className="font-mono text-xs text-subtle-foreground">
                              Shipped deliverables
                            </div>
                            <ul className="space-y-2 text-xs text-muted-foreground leading-relaxed">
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

            <div className="mt-16 pt-6 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="font-mono text-xs text-muted-foreground">
                Education · {EDUCATION.degree}, {EDUCATION.institution} (
                {EDUCATION.period} · GPA {EDUCATION.gpa})
              </div>
              <div className="flex items-center gap-6">
                <a
                  href={PROFILE.cvUrl}
                  download="CV-Muhamad-Najwan.pdf"
                  className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground hover:text-accent-pink transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                >
                  <Download
                    className="w-4 h-4 text-subtle-foreground"
                    strokeWidth={1.5}
                  />
                  <span>Download CV</span>
                </a>
                <div className="text-2xl font-semibold tracking-tight text-foreground">
                  <span>najwan</span>
                  <span className="text-accent-torii">.</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Selected Work Showcase (#work — Index + Sticky Stacking Deck) */}
        <section id="work" className="relative scroll-mt-16">
          {/* Work index table */}
          <div className="py-16 sm:py-20">
            <div className="mx-auto max-w-[1160px] px-4 sm:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="font-mono text-xs text-subtle-foreground">
                  03 / Selected work
                </div>
                <div data-reveal className="md:text-right">
                  <h2 className="font-display text-3xl sm:text-5xl tracking-[-0.035em]">
                    <span className="text-foreground">Selected </span>
                    <span className="text-muted-foreground">Work</span>
                  </h2>
                  <p className="mt-3 font-mono text-xs leading-relaxed text-muted-foreground max-w-[56ch] md:ml-auto">
                    Five production projects at a glance: what I built, where it
                    stands, and when. Jump straight to a case study, or scroll
                    through in order.
                  </p>
                </div>
              </div>

              <ol className="mt-12 border-t border-rule">
                {flagshipProjects.map((proj, idx) => (
                  <li
                    key={proj.id}
                    data-reveal
                    className="border-b border-border"
                  >
                    <a
                      href={`#work-stage-${idx}`}
                      className="group grid grid-cols-[2.5rem_1fr_auto] sm:grid-cols-12 gap-x-4 gap-y-1 items-baseline py-5 px-3 -mx-3 rounded hover:bg-surface transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="sm:col-span-1 font-mono text-xs tabular-nums text-subtle-foreground group-hover:text-accent-pink transition-colors">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="sm:col-span-5 font-display text-xl sm:text-2xl tracking-[-0.02em] text-foreground group-hover:text-accent-pink transition-colors">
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
                          <span className="inline-flex items-center gap-2 text-foreground">
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${
                                proj.status === "Live"
                                  ? "bg-success"
                                  : "bg-accent-pink"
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
                : "Capabilities & stack";

            return (
              <React.Fragment key={proj.id}>
                <div
                  id={`work-stage-${idx}`}
                  aria-hidden="true"
                  className="scroll-mt-20"
                />
                <article
                  aria-label={proj.title}
                  style={{ zIndex: 10 + idx }}
                  className={`relative scroll-mt-16 lg:sticky lg:top-[60px] lg:min-h-[calc(100svh-60px)] border-t border-rule ${bgClass} flex flex-col lg:flex-row`}
                >
                  {/* Left Sidebar (38%) */}
                  <div className="lg:w-[38%] flex flex-col justify-between p-6 sm:p-8 lg:p-9 border-b lg:border-b-0 lg:border-r border-border">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-semibold tracking-tight text-foreground">
                          najwan<span className="text-accent-torii">.</span>
                        </span>
                        <span className="font-mono text-xs tabular-nums text-accent-pink">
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

                    <div className="py-5 lg:py-4">
                      <h3 className="font-display text-2xl sm:text-3xl lg:text-[2.25rem] leading-[1.06] tracking-[-0.03em] text-foreground">
                        {proj.title}
                      </h3>
                      <div className="mt-2 font-mono text-xs text-accent-pink">
                        {proj.category}
                      </div>
                      <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
                        {proj.role && (
                          <div className="flex gap-2">
                            <dt className="text-subtle-foreground">Role</dt>
                            <dd className="text-foreground">{proj.role}</dd>
                          </div>
                        )}
                        {proj.status && (
                          <div className="flex gap-2">
                            <dt className="text-subtle-foreground">Status</dt>
                            <dd className="text-foreground">{proj.status}</dd>
                          </div>
                        )}
                      </dl>
                      <p className="mt-4 text-sm sm:text-base text-muted-foreground leading-relaxed">
                        {proj.description}
                      </p>

                      <ul className="mt-4 space-y-2 text-xs sm:text-sm text-muted-foreground">
                        {proj.highlights.slice(0, 2).map((hl) => (
                          <li
                            key={hl}
                            className="flex items-start gap-2.5 leading-relaxed"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 rounded-full bg-accent-pink shrink-0"
                            />
                            <span>{hl}</span>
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
                              className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-border bg-card font-mono text-xs text-muted-foreground"
                            >
                              <TechIcon
                                name={tag}
                                className="w-3.5 h-3.5 shrink-0 text-subtle-foreground"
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
                          className="inline-flex items-center gap-2 rounded border border-primary bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-transparent hover:text-foreground transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                            className="inline-flex items-center gap-2 rounded border border-border-strong bg-card px-4 py-2 text-sm text-foreground hover:border-accent-pink hover:text-accent-pink transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                        className="inline-flex items-center gap-2 hover:text-accent-pink transition-colors"
                      >
                        <span>{nextLabel}</span>
                        <ArrowDown className="w-4 h-4" strokeWidth={1.5} />
                      </a>
                    </div>
                  </div>

                  {/* Right Visual Canvas (62%) */}
                  <div className="lg:w-[62%] bg-surface-2 p-6 sm:p-8 lg:p-10 flex items-center justify-center overflow-hidden">
                    {proj.videoSrc && shots.length === 0 ? (
                      <div className="w-full max-w-4xl">
                        <div className="rounded border border-rule bg-black overflow-hidden shadow-[0_18px_40px_-20px_rgba(4,8,20,0.45)]">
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
                        className="group relative w-full max-w-4xl text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                      >
                        {secondaryShot && primaryShot ? (
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                            <div className="relative sm:col-span-7 rounded border border-rule bg-background overflow-hidden shadow-[0_18px_38px_-20px_rgba(4,8,20,0.35)]">
                              <img
                                src={primaryShot}
                                alt={shots[0]?.caption || proj.title}
                                className="w-full aspect-[16/10] object-cover object-top"
                              />
                              {proj.videoSrc && (
                                <span className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/40 transition-colors">
                                  <span className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                                    <Play
                                      className="w-4 h-4 fill-current ml-0.5"
                                      strokeWidth={1.5}
                                    />
                                  </span>
                                </span>
                              )}
                            </div>
                            <div className="sm:col-span-5 rounded border border-rule bg-background overflow-hidden shadow-[0_18px_38px_-20px_rgba(4,8,20,0.35)]">
                              <img
                                src={secondaryShot}
                                alt={shots[1]?.caption || proj.title}
                                className="w-full aspect-[16/10] object-cover object-top"
                              />
                            </div>
                          </div>
                        ) : (
                          primaryShot && (
                            <div className="relative rounded border border-rule bg-background overflow-hidden shadow-[0_18px_38px_-20px_rgba(4,8,20,0.35)]">
                              <img
                                src={primaryShot}
                                alt={shots[0]?.caption || proj.title}
                                className="w-full max-h-[65vh] object-cover object-top"
                              />
                              {proj.videoSrc && (
                                <span className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/40 transition-colors">
                                  <span className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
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
          <div className="relative z-20 bg-background border-t border-rule py-14 sm:py-16">
            <div className="mx-auto max-w-[1160px] px-4 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="font-mono text-xs text-subtle-foreground">
                  Additional shipped systems
                </div>
                <Link
                  href="/archive"
                  className="inline-flex items-center gap-2 font-mono text-xs text-accent-pink hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                >
                  <span>View full archive</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
              </div>

              <ul className="divide-y divide-border border-y border-border">
                {additionalProjects.map((proj) => (
                  <li key={proj.id} data-reveal>
                    <button
                      type="button"
                      onClick={() => setSelectedProject(proj)}
                      className="w-full py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center text-left hover:bg-surface px-3 -mx-3 rounded transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="sm:col-span-5 text-sm font-medium text-foreground">
                        {proj.title}
                      </span>
                      <span className="sm:col-span-3 font-mono text-xs text-muted-foreground">
                        {proj.role ?? proj.category}
                      </span>
                      <span className="sm:col-span-2 font-mono text-xs text-muted-foreground tabular-nums">
                        {proj.metricValue}
                      </span>
                      <span className="sm:col-span-2 font-mono text-xs text-subtle-foreground sm:text-right tabular-nums">
                        {proj.period}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <div
                data-reveal
                className="mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              >
                <p className="font-display text-2xl sm:text-3xl tracking-[-0.025em] text-foreground">
                  Like what you see?{" "}
                  <span className="text-muted-foreground">
                    Let&apos;s talk
                  </span>
                </p>
                <PrimaryCtas />
              </div>
            </div>
          </div>
        </section>

        {/* 5. Capabilities Painted Plates & Technical Stack (#specs) */}
        <section
          id="specs"
          className="scroll-mt-16 border-t border-rule py-16 sm:py-20"
        >
          <div className="mx-auto max-w-[1160px] px-4 sm:px-8">
            {/* Editorial Centered Header */}
            <header className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
              <div className="font-mono text-xs text-subtle-foreground mb-2.5">
                04 / Capabilities &amp; stack
              </div>
              <h2
                data-reveal
                className="font-display text-3xl sm:text-5xl tracking-[-0.035em] text-foreground"
              >
                Crafted across{" "}
                <span className="text-muted-foreground">
                  every layer
                </span>
              </h2>
              <p className="mt-4 font-mono text-xs sm:text-sm leading-relaxed text-muted-foreground">
                One engineer spanning Figma prototypes, Next.js interfaces,
                atomic PostgreSQL schemas, and automated pipelines.
              </p>
            </header>

            {/* 4 Architectural Capability Cards with Full-Bleed Painted Plates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
              {CAPABILITIES.map((cap, idx) => {
                const plate = CAPABILITY_PLATES[idx];
                const num = String(idx + 1).padStart(2, "0");

                return (
                  <article
                    key={cap.title}
                    data-reveal
                    className="tokyo-bcard flex flex-col justify-between overflow-hidden"
                  >
                    <div className="p-6 pb-5">
                      <h3 className="flex items-baseline gap-3 text-base font-medium text-foreground">
                        <span className="font-mono text-xs font-medium tabular-nums text-accent-pink">
                          {num}
                        </span>
                        <span>{cap.title}</span>
                      </h3>
                      <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed max-w-[54ch]">
                        {cap.description}
                      </p>
                    </div>

                    <div className="tokyo-plate aspect-[16/9] w-full">
                      {plate?.src ? (
                        <img
                          src={plate.src}
                          alt={plate.alt}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <AutomationPlate />
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Technical Stack & Verified Credentials Architectural Split */}
            <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 border border-rule bg-surface">
              {/* Left: Verified Awards, Certifications & Live GitHub */}
              <div className="lg:col-span-5 p-6 sm:p-10 border-b lg:border-b-0 lg:border-r border-border flex flex-col justify-between gap-8">
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                    <span className="text-subtle-foreground">
                      Awards &amp; certifications
                    </span>
                    <span className="text-accent-teal tabular-nums">
                      {githubStatusLabel}
                    </span>
                  </div>

                  <h3 className="font-display text-3xl sm:text-4xl tracking-[-0.03em] text-foreground">
                    Verified Credentials
                  </h3>

                  <div className="divide-y divide-border border-y border-border">
                    {CREDENTIALS.slice(0, 5).map((cred) => (
                      <div
                        key={cred.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-xs"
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

                <div className="pt-4 border-t border-border flex items-center justify-between font-mono text-xs text-subtle-foreground">
                  <span>{CREDENTIALS.length} verified records</span>
                  <Link
                    href="/archive"
                    className="inline-flex items-center gap-1.5 text-accent-pink hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                  >
                    <span>All credentials</span>
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                  </Link>
                </div>
              </div>

              {/* Right: Grouped Technical Stack */}
              <div className="lg:col-span-7 p-6 sm:p-10 bg-background/60 flex flex-col justify-between gap-8">
                <div className="space-y-6">
                  <div className="font-mono text-xs text-subtle-foreground">
                    Grouped by engineering layer
                  </div>

                  <h3 className="font-display text-3xl sm:text-4xl tracking-[-0.03em] text-foreground">
                    Technical Stack
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                    {FOCUS_AREAS.map((area) => (
                      <div
                        key={area.title}
                        className="border-t border-border pt-4"
                      >
                        <div className="font-mono text-xs text-accent-pink mb-3">
                          {area.title}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {area.skills.map((skill) => (
                            <span
                              key={skill}
                              className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-border bg-card font-mono text-xs text-muted-foreground"
                            >
                              <TechIcon
                                name={skill}
                                className="w-3.5 h-3.5 shrink-0 text-subtle-foreground"
                              />
                              <span>{skill}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-border flex items-center justify-between font-mono text-xs text-subtle-foreground">
                  <span>Stack &amp; specifications</span>
                  <span className="text-foreground font-semibold">
                    najwan<span className="text-accent-torii">.</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Scenic Painted Tokyo Footer & Contact (#contact) */}
        <footer
          id="contact"
          className="relative isolate scroll-mt-16 overflow-hidden pt-14 sm:pt-16 pb-8 min-h-[620px] lg:min-h-[660px] flex flex-col justify-between"
        >
          {/* Full-bleed Nano Banana Painted Elevated Tokyo Horizon & Viaduct */}
          <div
            aria-hidden="true"
            className="footer-painting-mask pointer-events-none absolute inset-0 z-0"
          >
            <img
              src="/tokyo/footer-yozakura.jpg"
              alt=""
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-500 ${
                isDark ? "opacity-100" : "opacity-0"
              }`}
            />
            <img
              src="/tokyo/footer-dawn.jpg"
              alt=""
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-500 ${
                isDark ? "opacity-0" : "opacity-100"
              }`}
            />
            {/* Soft upper-sky legibility wash so headline & copy pass WCAG AA over every cloud pixel */}
            <div
              className="absolute inset-x-0 top-0 h-[54%]"
              style={{
                background: isDark
                  ? "linear-gradient(to bottom, rgba(10, 17, 32, 0.86) 0%, rgba(10, 17, 32, 0.56) 58%, rgba(10, 17, 32, 0) 100%)"
                  : "linear-gradient(to bottom, rgba(246, 241, 236, 0.88) 0%, rgba(246, 241, 236, 0.56) 58%, rgba(246, 241, 236, 0) 100%)",
              }}
            />
            {/* Calm bottom edge gradient so fine-print footer links maintain WCAG AA contrast */}
            <div
              className="absolute inset-x-0 bottom-0 h-44"
              style={{
                background: isDark
                  ? "linear-gradient(to bottom, rgba(9, 13, 27, 0) 0%, rgba(9, 13, 27, 0.88) 72%, rgba(9, 13, 27, 0.96) 100%)"
                  : "linear-gradient(to bottom, rgba(246, 241, 236, 0) 0%, rgba(246, 241, 236, 0.9) 72%, rgba(246, 241, 236, 0.97) 100%)",
              }}
            />
          </div>

          {/* Upper Sky: Editorial Contact Invitation & Direct Contact Plaque */}
          <div className="relative z-10 mx-auto w-full max-w-[1160px] px-4 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div data-reveal className="lg:col-span-7">
                <div className="font-mono text-xs text-accent-pink">
                  05 / Work inquiries &amp; collaboration
                </div>
                <h2 className="font-display mt-3 text-3xl sm:text-5xl tracking-[-0.035em] leading-[1.04] text-foreground">
                  <span>Hiring, or have</span>
                  <br />
                  <span className="text-muted-foreground">
                    a project in mind?
                  </span>
                </h2>
                <p className="mt-4 text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed">
                  Looking for a full-stack engineer to build production web
                  platforms, REST APIs, or product interfaces? Download my CV or
                  send a direct note.
                </p>

                <PrimaryCtas className="mt-7" />
              </div>

              {/* Architectural Direct Contact Plaque */}
              <div
                data-reveal
                className="lg:col-span-5 rounded border border-rule bg-surface/92 p-6 sm:p-8 shadow-[0_20px_48px_-24px_rgba(4,8,20,0.45)] space-y-6"
              >
                <div>
                  <div className="font-mono text-xs text-subtle-foreground mb-1">
                    Direct line
                  </div>
                  <button
                    type="button"
                    onClick={() => copyValue(PROFILE.phone, "phone")}
                    className="inline-flex items-center gap-2 font-mono text-lg sm:text-xl font-medium tabular-nums text-foreground hover:text-accent-pink transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                  >
                    <span>
                      {copiedKey === "phone" ? "Copied" : PROFILE.phone}
                    </span>
                    {copiedKey === "phone" ? (
                      <Check
                        className="w-4 h-4 text-success"
                        strokeWidth={1.5}
                      />
                    ) : (
                      <Copy
                        className="w-4 h-4 text-subtle-foreground"
                        strokeWidth={1.5}
                      />
                    )}
                  </button>
                </div>

                <div className="border-t border-border pt-5">
                  <div className="font-mono text-xs text-subtle-foreground mb-1">
                    Email address
                  </div>
                  <button
                    type="button"
                    onClick={() => copyValue(PROFILE.email, "email")}
                    className="inline-flex items-center gap-2 text-base sm:text-xl font-medium text-foreground underline decoration-accent-pink decoration-2 underline-offset-[6px] hover:text-accent-pink transition-colors break-all cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                  >
                    <span>
                      {copiedKey === "email" ? "Copied" : PROFILE.email}
                    </span>
                    {copiedKey === "email" ? (
                      <Check
                        className="w-4 h-4 text-success shrink-0"
                        strokeWidth={1.5}
                      />
                    ) : (
                      <Copy
                        className="w-4 h-4 text-subtle-foreground shrink-0"
                        strokeWidth={1.5}
                      />
                    )}
                  </button>
                </div>

                <div className="border-t border-border pt-5 flex flex-wrap items-center gap-5 text-sm text-muted-foreground">
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-accent-pink transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                  >
                    <GithubIcon className="w-4 h-4 text-subtle-foreground" />
                    <span>GitHub</span>
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </a>
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-accent-pink transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                  >
                    <LinkedinIcon className="w-4 h-4 text-subtle-foreground" />
                    <span>LinkedIn</span>
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </a>
                  <Link
                    href="/archive"
                    className="inline-flex items-center gap-1.5 hover:text-accent-pink transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                  >
                    <FileText
                      className="w-4 h-4 text-subtle-foreground"
                      strokeWidth={1.5}
                    />
                    <span>Archive</span>
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Grounded Fine-Print Foot Bar below the painted Tokyo viaduct */}
          <div className="relative z-10 mt-36 sm:mt-44 mx-auto w-full max-w-[1160px] px-4 sm:px-8 pt-5 border-t border-rule flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs text-muted-foreground">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="text-foreground font-semibold font-sans text-sm">
                najwan<span className="text-accent-torii">.</span>
              </span>
              <span>
                © 2026 {PROFILE.fullName} · {PROFILE.brand}
              </span>
              <span className="text-subtle-foreground">{PROFILE.location}</span>
            </div>

            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-x-5 gap-y-2"
            >
              <a
                href="#home"
                className="hover:text-accent-pink transition-colors"
              >
                Index
              </a>
              <a
                href="#about"
                className="hover:text-accent-pink transition-colors"
              >
                Manifesto
              </a>
              <a
                href="#journey"
                className="hover:text-accent-pink transition-colors"
              >
                Journey
              </a>
              <a
                href="#work"
                className="hover:text-accent-pink transition-colors"
              >
                Work
              </a>
              <a
                href="#specs"
                className="hover:text-accent-pink transition-colors"
              >
                Specs
              </a>
              <Link
                href="/archive"
                className="hover:text-accent-pink transition-colors"
              >
                Archive
              </Link>
            </nav>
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
