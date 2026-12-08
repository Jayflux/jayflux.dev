"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Code2,
  Copy,
  Database,
  ExternalLink,
  GraduationCap,
  Hammer,
  Heart,
  Mail,
  MapPin,
  Palette,
  Phone,
  Play,
  Server,
  Sparkles,
  Terminal,
  Trophy,
  Users,
} from "lucide-react";
import {
  CAPABILITIES,
  CREDENTIALS,
  EDUCATION,
  ENGINEERING_ACTIVITY,
  EXPERIENCES,
  FOCUS_AREAS,
  NOW_ITEMS,
  PROFILE,
  PROJECTS,
  type ProjectItem,
} from "@/data/portfolio";
import type { GitHubPayload } from "@/app/api/github/route";
import { ensureGsapRegistered, gsap, prefersReducedMotion } from "@/lib/gsap";
import { Navbar } from "./Navbar";
import { CommandPalette } from "./CommandPalette";
import { PointerRing, WindingRoadOverlay } from "./CustomEffects";
import { JourneyTerrain } from "./JourneyTerrain";
import { OrbitalCommits } from "./OrbitalCommits";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";
import { Preloader } from "./Preloader";
import { ProjectDetailModal } from "./ProjectDetailModal";

function GlowCard({
  children,
  className = "",
  reveal = false,
}: {
  children: React.ReactNode;
  className?: string;
  reveal?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      data-reveal={reveal ? "card" : undefined}
      className={`group relative overflow-hidden rounded-xl border border-border bg-card surface-highlight transition-colors duration-150 hover:border-foreground/20 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 skill-card-glow"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

function AvatarImage({
  className = "",
  alt = PROFILE.fullName,
}: {
  className?: string;
  alt?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl bg-card text-foreground font-semibold text-4xl tracking-tight ${className}`}
      >
        MN
      </div>
    );
  }

  return (
    <img
      src="/avatar-cutout.png"
      alt={alt}
      onError={() => setFailed(true)}
      className={`object-contain select-none ${className}`}
    />
  );
}

function SectionBackdrop({ number }: { number: string }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute -top-8 right-0 sm:right-6 font-semibold font-mono text-[11rem] sm:text-[16rem] leading-none text-foreground/[0.025]"
    >
      {number}
    </div>
  );
}

export function PortfolioApp() {
  const [commandOpen, setCommandOpen] = useState(false);
  const [wibTime, setWibTime] = useState("--:--");
  const [expandedExp, setExpandedExp] = useState<string | null>(EXPERIENCES[0].id);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [githubData, setGithubData] = useState<GitHubPayload | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: PROFILE.timezone,
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setWibTime(`${formatted} WIB`);
      } catch {
        setWibTime("WIB");
      }
    };
    updateClock();
    const id = setInterval(updateClock, 30_000);
    return () => clearInterval(id);
  }, []);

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

  useEffect(() => {
    if (prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal='section']").forEach((el) => {
        gsap.from(el, {
          y: 10,
          opacity: 0,
          duration: 0.42,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal='card']").forEach((el, idx) => {
        gsap.from(el, {
          y: 10,
          opacity: 0,
          duration: 0.38,
          delay: (idx % 4) * 0.04,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 92%",
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handleHeroMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(PROFILE.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(PROFILE.phone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 1800);
  };

  const jumpToProject = (idx: number) => {
    setActiveProjectIdx(idx);
    const container = carouselRef.current;
    if (!container) return;
    const card = container.children[idx] as HTMLElement | undefined;
    if (card) {
      card.scrollIntoView({
        behavior: "smooth",
        inline: "start",
        block: "nearest",
      });
    }
  };

  const handleCarouselScroll = () => {
    const container = carouselRef.current;
    if (!container) return;
    const scrollLeft = container.scrollLeft;
    const cardWidth =
      (container.children[0] as HTMLElement | undefined)?.offsetWidth || 360;
    const idx = Math.round(scrollLeft / (cardWidth + 20));
    setActiveProjectIdx(Math.max(0, Math.min(PROJECTS.length - 1, idx)));
  };

  const capabilityIcons = {
    code: Code2,
    database: Database,
    palette: Palette,
    terminal: Terminal,
  };

  const nowIcons = {
    graduation: GraduationCap,
    hammer: Hammer,
    users: Users,
    sparkles: Sparkles,
  };

  const statIcons = {
    graduation: GraduationCap,
    server: Server,
    users: Users,
  };

  const isGraphQL = githubData?.source === "github-graphql";
  const hasRestRepos =
    githubData?.source === "github-rest" && githubData.publicRepos !== null;

  const impactCounters = isGraphQL
    ? [
        {
          value: String(githubData.totalContributions ?? 0),
          label: "Contributions this year",
        },
        {
          value: String(githubData.currentStreak ?? 0),
          label: "Current streak (days)",
        },
        {
          value: String(githubData.activeDays ?? 0),
          label: "Active days this year",
        },
      ]
    : hasRestRepos
    ? [
        {
          value: `${githubData.publicRepos ?? 0}`,
          label: "Public GitHub repos (@Jayflux)",
        },
        {
          value: "24+",
          label: "RESTful APIs shipped",
        },
        {
          value: "3.89",
          label: "Cumulative GPA / 4.00",
        },
      ]
    : [
        { value: "24+", label: "RESTful APIs shipped" },
        { value: "5", label: "Dicoding certifications" },
        { value: "3.89", label: "Cumulative GPA / 4.00" },
      ];

  const orbitalCenterNumber = isGraphQL
    ? String(githubData.totalContributions ?? "24+")
    : hasRestRepos
    ? `${githubData.publicRepos}+`
    : "24+";
  const orbitalCenterLabel = isGraphQL
    ? "Commits"
    : hasRestRepos
    ? "Repos"
    : "APIs shipped";

  const activityFeed =
    githubData?.recentActivity && githubData.recentActivity.length > 0
      ? githubData.recentActivity
      : ENGINEERING_ACTIVITY;

  return (
    <div
      ref={rootRef}
      className="relative min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground"
    >
      <Preloader />
      <PointerRing />
      <WindingRoadOverlay />
      <Navbar onOpenCommand={() => setCommandOpen(true)} />
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />

      {/* 00 / Intro */}
      <section
        id="home"
        ref={heroRef}
        onMouseMove={handleHeroMove}
        className="relative min-h-screen pt-24 pb-16 flex flex-col justify-between hero-dot-grid overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hero-spotlight-layer"
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 flex-1 flex flex-col justify-center">
          {/* Centered Sticker Mascot */}
          <div className="relative mx-auto mb-10 sm:mb-12 flex items-center justify-center">
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
              <AvatarImage className="w-full h-full" />

              <div className="absolute -top-2 -left-4 sm:-left-8 inline-flex items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--semantic-green)]" />
                <span className="font-mono text-xs text-foreground">
                  {PROFILE.availability}
                </span>
              </div>
            </div>
          </div>

          <div className="max-w-5xl">
            <div className="chapter-marker mb-4">00 / Intro</div>
            <h1 className="text-hero tracking-tight">
              <span className="block">{PROFILE.firstName}</span>
              <span className="block">
                {PROFILE.lastName}
                <span className="cursor-blink text-[var(--accent-cobalt)]">_</span>
              </span>
            </h1>

            <p className="mt-5 font-mono text-sm sm:text-base text-muted-foreground">
              &gt; {PROFILE.roleLine}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground">
              <span>{PROFILE.openTo}</span>
              <span>·</span>
              <span>{PROFILE.location}</span>
              <span>·</span>
              <span className="tabular-nums">{wibTime}</span>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection("work")}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <span>View my work</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("contact")}
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-card hover:bg-muted px-5 py-2.5 text-sm font-medium transition-colors cursor-pointer"
                >
                  <span>Say hello</span>
                </button>

                <div className="flex items-center gap-2 pl-1">
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="w-9 h-9 rounded-lg border border-border bg-card hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <GithubIcon className="w-4 h-4" />
                  </a>
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="w-9 h-9 rounded-lg border border-border bg-card hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <LinkedinIcon className="w-4 h-4" />
                  </a>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    aria-label="Email"
                    className="w-9 h-9 rounded-lg border border-border bg-card hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Mail className="w-4 h-4" strokeWidth={1.5} />
                  </a>
                  <a
                    href={`tel:${PROFILE.phone.replace(/\s+/g, "")}`}
                    aria-label="Phone"
                    className="w-9 h-9 rounded-lg border border-border bg-card hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Phone className="w-4 h-4" strokeWidth={1.5} />
                  </a>
                </div>
              </div>

              <button
                type="button"
                onClick={() => scrollToSection("about")}
                className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <span>Read the story</span>
                <ArrowDown className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <main className="relative z-10">
        {/* 01 / Origin */}
        <section id="about" className="relative py-24 sm:py-32">
          <div
            data-reveal="section"
            className="mx-auto max-w-6xl px-4 sm:px-6 relative"
          >
            <SectionBackdrop number="01" />
            <div className="chapter-marker mb-4">01 / Origin</div>
            <h2 className="text-display max-w-4xl">{PROFILE.aboutHeadline}</h2>

            <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="font-mono text-xs text-muted-foreground">
                  // Origin story
                </div>
                <p className="text-base sm:text-lg text-foreground/90 leading-relaxed">
                  {PROFILE.aboutNarrative}
                </p>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  {PROFILE.aboutNarrativeSecondary}
                </p>

                <blockquote className="border-l-2 border-border pl-4 font-mono text-sm text-muted-foreground">
                  {PROFILE.aboutQuote}
                </blockquote>

                <div className="flex flex-wrap gap-2 pt-2">
                  {PROFILE.communities.map((c) => (
                    <span
                      key={c.label}
                      title={c.detail}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-mono text-muted-foreground"
                    >
                      <span>{c.label}</span>
                      <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col items-center">
                <div className="group relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
                  <div className="relative w-full h-full">
                    <AvatarImage className="w-full h-full" />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-75 transition-opacity duration-300 id-card-holo"
                    />
                  </div>
                </div>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  {PROFILE.handle}
                </a>
              </div>
            </div>

            {/* 3-Column Stats Bar */}
            <div className="mt-12 rounded-xl border border-border bg-card surface-highlight grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border">
              {PROFILE.stats.map((stat) => {
                const Icon = statIcons[stat.icon];
                return (
                  <div key={stat.label} className="p-6 flex flex-col gap-2">
                    <Icon className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                    <div className="text-3xl font-medium tabular-nums tracking-tight">
                      {stat.value}
                    </div>
                    <div className="font-mono text-xs text-muted-foreground">
                      {stat.label}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 2x2 Capability Grid */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {CAPABILITIES.map((cap) => {
                const Icon = capabilityIcons[cap.icon];
                return (
                  <GlowCard key={cap.title} reveal className="p-6">
                    <div className="w-9 h-9 rounded-lg border border-border bg-muted flex items-center justify-center mb-4">
                      <Icon className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-medium text-base sm:text-lg">
                      {cap.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                      {cap.description}
                    </p>
                  </GlowCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* 02 / Now */}
        <section id="now" className="relative py-24 sm:py-28">
          <div
            data-reveal="section"
            className="mx-auto max-w-6xl px-4 sm:px-6 relative"
          >
            <SectionBackdrop number="02" />
            <div className="flex items-center gap-3 mb-4">
              <div className="chapter-marker">02 / Now</div>
              <span className="h-2 w-2 rounded-full bg-[var(--semantic-green)]" />
            </div>
            <h2 className="text-display">Currently</h2>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4">
              {NOW_ITEMS.map((item) => {
                const Icon = nowIcons[item.icon];
                return (
                  <GlowCard key={item.label} reveal className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-9 h-9 rounded-lg border border-border bg-muted flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                      </div>
                      <div>
                        <div className="font-mono text-xs text-muted-foreground">
                          {item.label}
                        </div>
                        <p className="mt-1.5 text-base font-medium leading-snug">
                          {item.title}
                        </p>
                      </div>
                    </div>
                  </GlowCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* 03 / Journey */}
        <section id="journey" className="relative py-24 sm:py-28">
          <div
            data-reveal="section"
            className="mx-auto max-w-6xl px-4 sm:px-6 relative"
          >
            <SectionBackdrop number="03" />
            <div className="chapter-marker mb-4">03 / Journey</div>
            <h2 className="text-display">The Story So Far</h2>
            <p className="mt-3 text-base text-muted-foreground max-w-xl">
              From starting Informatics at UPNVJ in 2023 to shipping full-stack production platforms and leading cross-functional teams.
            </p>

            <div className="mt-10">
              <JourneyTerrain />
            </div>
          </div>
        </section>

        {/* 04 / Experience */}
        <section id="experience" className="relative py-24 sm:py-28">
          <div
            data-reveal="section"
            className="mx-auto max-w-6xl px-4 sm:px-6 relative"
          >
            <SectionBackdrop number="04" />
            <div className="chapter-marker mb-4">04 / Experience</div>
            <h2 className="text-display max-w-4xl">
              Shipping production software and leading teams
            </h2>

            <div className="mt-12 border-t border-border divide-y divide-border">
              {EXPERIENCES.map((exp) => {
                const isOpen = expandedExp === exp.id;
                return (
                  <div key={exp.id} className="py-5 sm:py-6">
                    <button
                      type="button"
                      onClick={() => setExpandedExp(isOpen ? null : exp.id)}
                      aria-expanded={isOpen}
                      className="w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 sm:w-56 shrink-0">
                        <span
                          className={`w-2 h-2 rounded-full transition-colors ${
                            isOpen ? "bg-[var(--accent-cobalt)]" : "bg-muted-foreground/40"
                          }`}
                        />
                        <span className="font-mono text-xs text-muted-foreground tabular-nums">
                          {exp.period}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-base sm:text-lg group-hover:text-foreground transition-colors">
                          {exp.role}
                        </div>
                        <div className="mt-0.5 inline-flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground">
                          <Building2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                          <span>{exp.organization}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                        <span className="px-2.5 py-0.5 rounded-md border border-border font-mono text-xs text-muted-foreground">
                          {exp.badge}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-muted-foreground transition-transform duration-150 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                          strokeWidth={1.5}
                        />
                      </div>
                    </button>

                    {isOpen && (
                      <div className="mt-5 sm:pl-56 grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-9 space-y-3">
                          <p className="text-sm text-foreground/90 leading-relaxed">
                            {exp.summary}
                          </p>
                          <ul className="space-y-2 text-sm text-muted-foreground">
                            {exp.highlights.map((h, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-2.5 leading-relaxed"
                              >
                                <span className="mt-2 w-1 h-1 rounded-full bg-muted-foreground shrink-0" />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="flex flex-wrap gap-1.5 pt-2">
                            {exp.tech.map((t) => (
                              <span
                                key={t}
                                className="px-2.5 py-1 rounded-md border border-border bg-muted/50 font-mono text-xs text-muted-foreground"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="lg:col-span-3 flex flex-col gap-2 font-mono text-xs text-muted-foreground">
                          <div className="inline-flex items-center gap-2">
                            <Clock className="w-4 h-4" strokeWidth={1.5} />
                            <span>{exp.duration}</span>
                          </div>
                          <div className="inline-flex items-center gap-2">
                            <MapPin className="w-4 h-4" strokeWidth={1.5} />
                            <span>{exp.location}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 05 / Study */}
        <section id="education" className="relative py-24 sm:py-28">
          <div
            data-reveal="section"
            className="mx-auto max-w-6xl px-4 sm:px-6 relative"
          >
            <SectionBackdrop number="05" />
            <div className="chapter-marker mb-4">05 / Study</div>
            <h2 className="text-display max-w-4xl">
              Where curiosity becomes credential
            </h2>

            <GlowCard reveal className="mt-10 p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-start gap-5">
                <div className="w-10 h-10 rounded-lg border border-border bg-muted flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xl sm:text-2xl font-medium">
                      {EDUCATION.institution}
                    </h3>
                    <span className="font-mono text-xs px-2.5 py-1 rounded-md border border-border bg-muted tabular-nums">
                      GPA {EDUCATION.gpa}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs sm:text-sm text-muted-foreground">
                    {EDUCATION.degree}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                      <Calendar className="w-4 h-4" strokeWidth={1.5} />
                      {EDUCATION.period}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted px-2.5 py-0.5 font-mono text-xs text-foreground">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--semantic-green)]" />
                      {EDUCATION.status}
                    </span>
                  </div>

                  <p className="mt-4 text-sm text-muted-foreground leading-relaxed max-w-3xl">
                    {EDUCATION.summary}
                  </p>
                </div>
              </div>
            </GlowCard>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {FOCUS_AREAS.map((area) => (
                <GlowCard key={area.title} reveal className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-lg border border-border bg-muted flex items-center justify-center">
                      <Code2 className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-medium text-base">{area.title}</h3>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {area.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded-md border border-border bg-muted/40 font-mono text-xs text-muted-foreground"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </GlowCard>
              ))}
            </div>
          </div>
        </section>

        {/* 06 / Credentials */}
        <section id="credentials" className="relative py-24 sm:py-28">
          <div
            data-reveal="section"
            className="mx-auto max-w-6xl px-4 sm:px-6 relative"
          >
            <SectionBackdrop number="06" />
            <div className="chapter-marker mb-4">06 / Credentials</div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-display">Awards &amp; Certs</h2>
              <div className="flex items-center gap-5 font-mono text-xs text-muted-foreground pb-2">
                <Link
                  href="/archive"
                  className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                >
                  <span>Full archive</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                >
                  <span>LinkedIn profile</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                </a>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
              {CREDENTIALS.map((cred) => {
                const Icon =
                  cred.type === "Award"
                    ? Trophy
                    : cred.type === "Scholarship"
                    ? Award
                    : BadgeCheck;
                return (
                  <GlowCard key={cred.id} reveal className="flex flex-col h-full">
                    <div className="h-32 border-b border-border bg-muted/30 flex flex-col items-center justify-center">
                      <Icon
                        className="w-6 h-6 text-muted-foreground group-hover:text-foreground transition-colors"
                        strokeWidth={1.5}
                      />
                      <span className="mt-2 font-mono text-xs text-muted-foreground">
                        {cred.type}
                      </span>
                    </div>
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted-foreground">
                        <span>{cred.issuer}</span>
                        <span>·</span>
                        <span>{cred.meta}</span>
                      </div>
                      <h3 className="mt-2.5 text-lg font-medium leading-snug">
                        {cred.title}
                      </h3>
                      <p className="mt-2 text-sm text-muted-foreground leading-relaxed flex-1">
                        {cred.description}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {cred.tags.map((t) => (
                          <span
                            key={t}
                            className="px-2.5 py-0.5 rounded-md border border-border bg-muted/40 font-mono text-xs text-muted-foreground"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </GlowCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* 07 / Work */}
        <section id="work" className="relative py-24 sm:py-28">
          <div
            data-reveal="section"
            className="mx-auto max-w-6xl px-4 sm:px-6 relative"
          >
            <SectionBackdrop number="07" />
            <div className="chapter-marker mb-4">07 / Work</div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-display">Selected Work</h2>
              <div className="flex items-center gap-5 font-mono text-xs text-muted-foreground pb-2">
                <Link
                  href="/archive"
                  className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                >
                  <span>Case studies</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
                <span>Scroll to explore →</span>
              </div>
            </div>

            <div
              ref={carouselRef}
              onScroll={handleCarouselScroll}
              className="mt-10 flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 no-scrollbar"
            >
              {PROJECTS.map((proj) => {
                const thumbSrc =
                  proj.videoPoster || proj.screenshots?.[0]?.src || null;
                return (
                  <GlowCard
                    key={proj.id}
                    className="min-w-[310px] sm:min-w-[370px] max-w-[390px] snap-start flex flex-col justify-between shrink-0"
                  >
                    {thumbSrc && (
                      <button
                        type="button"
                        onClick={() => setSelectedProject(proj)}
                        aria-label={`Preview ${proj.title}`}
                        className="relative w-full aspect-[16/10] border-b border-border bg-muted/30 overflow-hidden cursor-pointer group/thumb text-left"
                      >
                        <img
                          src={thumbSrc}
                          alt={proj.title}
                          className="w-full h-full object-cover object-top"
                        />
                        {proj.videoSrc ? (
                          <span className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover/thumb:bg-black/40 transition-colors">
                            <span className="w-10 h-10 rounded-lg bg-white text-[#0b0d14] flex items-center justify-center">
                              <Play className="w-4 h-4 fill-current ml-0.5" strokeWidth={1.5} />
                            </span>
                          </span>
                        ) : (
                          <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-md bg-background/90 border border-border font-mono text-xs text-foreground opacity-0 group-hover/thumb:opacity-100 transition-opacity">
                            {proj.screenshots && proj.screenshots.length > 1
                              ? `${proj.screenshots.length} screenshots`
                              : "View preview"}
                          </span>
                        )}
                      </button>
                    )}

                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono text-xs text-muted-foreground">
                          <span>{proj.category}</span>
                          <span>{proj.period}</span>
                        </div>
                        <h3 className="mt-2 text-lg font-medium tracking-tight">
                          {proj.title}
                        </h3>
                        <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed line-clamp-3">
                          {proj.description}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-border">
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {proj.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-md border border-border bg-muted/40 font-mono text-xs text-muted-foreground"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center justify-between gap-2 font-mono text-xs text-muted-foreground">
                          <button
                            type="button"
                            onClick={() => setSelectedProject(proj)}
                            className="inline-flex items-center gap-1.5 text-foreground hover:underline cursor-pointer"
                          >
                            <span>
                              {proj.videoSrc ? "Watch & details" : "Preview & details"}
                            </span>
                          </button>

                          <div className="flex items-center gap-2">
                            <span className="text-foreground font-medium tabular-nums">
                              {proj.metricValue}
                            </span>
                            {proj.url && (
                              <a
                                href={proj.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Open ${proj.title}`}
                                className="p-1.5 rounded-md border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                              >
                                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </GlowCard>
                );
              })}
            </div>

            <div className="mt-4 flex items-center gap-2" aria-label="Jump to project">
              {PROJECTS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`Jump to ${p.title}`}
                  onClick={() => jumpToProject(idx)}
                  className={`h-1.5 rounded-full transition-colors cursor-pointer ${
                    activeProjectIdx === idx
                      ? "w-7 bg-[var(--accent-cobalt)]"
                      : "w-1.5 bg-muted-foreground/35 hover:bg-muted-foreground"
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 08 / Connect */}
        <section id="contact" className="relative py-24 sm:py-28">
          <div
            data-reveal="section"
            className="mx-auto max-w-6xl px-4 sm:px-6 relative"
          >
            <SectionBackdrop number="08" />
            <div className="chapter-marker mb-4">08 / Connect</div>
            <h2 className="text-display max-w-5xl">
              Got an idea? Let&apos;s build something extraordinary together
            </h2>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-3 text-xl sm:text-3xl font-mono font-medium hover:text-muted-foreground transition-colors break-all"
              >
                <ArrowRight className="w-5 h-5 shrink-0" strokeWidth={1.5} />
                <span>{PROFILE.email}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card hover:bg-muted px-3 py-1.5 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-4 h-4 text-[var(--semantic-green)]" strokeWidth={1.5} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" strokeWidth={1.5} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-xl border border-border bg-card hover:border-foreground/20 p-6 flex flex-col items-center justify-center gap-3 transition-colors"
              >
                <span className="w-9 h-9 rounded-lg border border-border bg-muted flex items-center justify-center text-muted-foreground group-hover:text-foreground transition-colors">
                  <GithubIcon className="w-4 h-4" />
                </span>
                <span className="font-mono text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                  GitHub (@Jayflux)
                </span>
              </a>

              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-xl border border-border bg-card hover:border-foreground/20 p-6 flex flex-col items-center justify-center gap-3 transition-colors"
              >
                <span className="w-9 h-9 rounded-lg border border-border bg-muted flex items-center justify-center text-muted-foreground group-hover:text-foreground transition-colors">
                  <LinkedinIcon className="w-4 h-4" />
                </span>
                <span className="font-mono text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                  LinkedIn (mnajwannn)
                </span>
              </a>

              <a
                href={`mailto:${PROFILE.email}`}
                className="group rounded-xl border border-border bg-card hover:border-foreground/20 p-6 flex flex-col items-center justify-center gap-3 transition-colors"
              >
                <span className="w-9 h-9 rounded-lg border border-border bg-muted flex items-center justify-center text-muted-foreground group-hover:text-foreground transition-colors">
                  <Mail className="w-4 h-4" strokeWidth={1.5} />
                </span>
                <span className="font-mono text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                  Email
                </span>
              </a>

              <button
                type="button"
                onClick={handleCopyPhone}
                className="group rounded-xl border border-border bg-card hover:border-foreground/20 p-6 flex flex-col items-center justify-center gap-3 transition-colors cursor-pointer"
              >
                <span className="w-9 h-9 rounded-lg border border-border bg-muted flex items-center justify-center text-muted-foreground group-hover:text-foreground transition-colors">
                  {copiedPhone ? (
                    <Check className="w-4 h-4 text-[var(--semantic-green)]" strokeWidth={1.5} />
                  ) : (
                    <Phone className="w-4 h-4" strokeWidth={1.5} />
                  )}
                </span>
                <span className="font-mono text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                  {copiedPhone ? "Copied" : PROFILE.phone}
                </span>
              </button>
            </div>

            <div className="mt-8 font-mono text-xs text-muted-foreground">
              Based in · {PROFILE.fullAddress} · Open to software engineering roles
            </div>
          </div>
        </section>

        {/* 09 / Impact */}
        <section id="commits" className="relative py-24 sm:py-28">
          <div
            data-reveal="section"
            className="mx-auto max-w-6xl px-4 sm:px-6 relative"
          >
            <SectionBackdrop number="09" />
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <div className="chapter-marker">09 / Impact</div>
              {githubData && (
                <span className="font-mono text-xs px-2 py-0.5 rounded-md border border-border bg-card text-muted-foreground">
                  {isGraphQL
                    ? "GitHub GraphQL live"
                    : hasRestRepos
                    ? "GitHub REST live"
                    : "CV baseline"}
                </span>
              )}
            </div>
            <h2 className="text-display">Every shipped system counts</h2>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl">
              {impactCounters.map((c) => (
                <div key={c.label}>
                  <div className="text-4xl font-medium font-mono tabular-nums">
                    {c.value}
                  </div>
                  <div className="mt-1 font-mono text-xs text-muted-foreground">
                    {c.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12">
              <OrbitalCommits
                centerNumber={orbitalCenterNumber}
                centerLabel={orbitalCenterLabel}
                monthlyRings={githubData?.monthlyRings ?? null}
              />
            </div>

            <div className="mt-14 max-w-3xl">
              <div className="font-mono text-xs text-muted-foreground mb-4">
                Recent activity &amp; milestones
              </div>
              <div className="divide-y divide-border border-y border-border">
                {activityFeed.map((item) => {
                  const isExternal = item.href.startsWith("http");
                  return (
                    <a
                      key={`${item.action}-${item.target}`}
                      href={item.href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm hover:bg-card px-2 -mx-2 rounded-lg transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Briefcase className="w-4 h-4 text-muted-foreground shrink-0" strokeWidth={1.5} />
                        <span className="font-mono text-xs text-muted-foreground shrink-0">
                          {item.action}
                        </span>
                        <span className="truncate font-medium">{item.target}</span>
                      </div>
                      <span className="font-mono text-xs text-muted-foreground shrink-0 tabular-nums">
                        {item.time}
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      {/* Footer */}
      <footer className="relative z-10 border-t border-border bg-background/90">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs text-muted-foreground">
          <div>
            © 2026 {PROFILE.fullName} — {PROFILE.location}
          </div>
          <div className="flex items-center gap-5">
            <a
              href="#credentials"
              className="hover:text-foreground transition-colors"
            >
              Credentials
            </a>
            <Link
              href="/archive"
              className="hover:text-foreground transition-colors"
            >
              Archive
            </Link>
            <a href="#work" className="hover:text-foreground transition-colors">
              Work
            </a>
          </div>
          <div className="inline-flex items-center gap-1.5">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.5} />
            <span>using Next.js + GSAP</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
