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

const SWATCHES = [
  {
    id: "graphite",
    name: "Graphite base",
    hex: "#111113",
    bg: "#111113",
    fg: "#f4f4f5",
    tall: true,
    bordered: true,
  },
  {
    id: "orange",
    name: "Switch orange",
    hex: "#EC6426",
    bg: "#EC6426",
    fg: "#111113",
    tall: false,
    bordered: false,
  },
  {
    id: "pink",
    name: "Console pink",
    hex: "#E4A5CA",
    bg: "#E4A5CA",
    fg: "#111113",
    tall: false,
    bordered: false,
  },
  {
    id: "amber",
    name: "Terminal amber",
    hex: "#F8A91F",
    bg: "#F8A91F",
    fg: "#111113",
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
  const [activeSentence, setActiveSentence] = useState<number>(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const manifestoRef = useRef<HTMLElement>(null);

  const flagshipProjects = PROJECTS.slice(0, 5);
  const additionalProjects = PROJECTS.slice(5);

  // Restore locally edited display name
  useEffect(() => {
    setReducedMotion(prefersReducedMotion());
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

  // Scroll-reactive manifesto highlight
  useEffect(() => {
    if (reducedMotion) return;

    const updateHighlight = () => {
      const el = manifestoRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw = (vh * 0.72 - rect.top) / (rect.height * 0.75);
      const progress = Math.max(0, Math.min(0.999, raw));
      const idx = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;
      setActiveSentence(idx);
    };

    updateHighlight();
    window.addEventListener("scroll", updateHighlight, { passive: true });
    return () => window.removeEventListener("scroll", updateHighlight);
  }, [reducedMotion]);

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
    <div className="min-h-screen bg-[#111113] text-[#f4f4f5] selection:bg-[#E4A5CA] selection:text-[#111113] flex flex-col">
      <Navbar onOpenCommand={() => setCommandOpen(true)} />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
      />

      <main className="flex-1">
        {/* 1. Hero / Index */}
        <section
          id="home"
          className="mx-auto max-w-[1320px] px-4 sm:px-8 pt-10 sm:pt-12 pb-12 sm:pb-16 flex flex-col items-center"
        >
          <div className="inline-flex items-center gap-2 font-mono text-xs text-[#a1a1aa] mb-4">
            <span className="h-2 w-2 rounded-full bg-[#4cc38a]" />
            <span>Available for work · Jakarta, ID (GMT+7)</span>
          </div>

          <h1 className="text-center text-3xl sm:text-5xl font-medium tracking-tight text-[#f4f4f5]">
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
                className="inline-block bg-transparent text-[#E4A5CA] border-b-2 border-[#E4A5CA] text-center focus:outline-none"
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
                className="text-[#E4A5CA] underline decoration-[#E4A5CA]/80 decoration-2 underline-offset-[6px] hover:decoration-[#E4A5CA] cursor-text focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F] rounded"
              >
                {displayName}
              </button>
            )}
          </h1>

          <p className="mt-3 text-center text-sm sm:text-base text-[#a1a1aa] max-w-xl">
            Final-year Informatics engineer shipping Next.js, PostgreSQL, and
            macOS software
          </p>

          <div className="mt-8 w-full max-w-[1040px]">
            <PortfolioConsole
              displayName={displayName}
              onNavigateSection={scrollToSection}
            />
          </div>

          <button
            type="button"
            onClick={() => scrollToSection("about")}
            className="mt-8 inline-flex items-center gap-2 font-mono text-xs text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F] rounded px-2 py-1"
          >
            <span>Manifesto</span>
            <ArrowDown className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </section>

        {/* Calm Static Credibility Strip */}
        <div
          aria-label="Engineering milestones"
          className="border-y border-white/[0.08] bg-[#141417]"
        >
          <div className="mx-auto max-w-[1320px] px-4 sm:px-8 py-4 flex flex-wrap items-center justify-center sm:justify-between gap-x-6 gap-y-2 font-mono text-xs text-[#a1a1aa] tabular-nums">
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
            <div className="font-mono text-xs text-[#71717a]">
              01 / Manifesto
            </div>

            <h2 className="max-w-5xl text-3xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-[-0.025em] leading-[1.12]">
              {MANIFESTO_SENTENCES.map((sentence, idx) => {
                const isLit = reducedMotion || activeSentence === idx;
                return (
                  <span
                    key={sentence}
                    className={`transition-colors duration-300 ${
                      isLit ? "text-[#f4f4f5]" : "text-[#52525b]"
                    }`}
                  >
                    {sentence}
                    {idx < MANIFESTO_SENTENCES.length - 1 ? " " : ""}
                  </span>
                );
              })}
            </h2>

            <div className="pt-8 border-t border-white/[0.08] grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-7">
                <div className="font-mono text-xs text-[#71717a] mb-3">
                  Core stack &amp; tools
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
                  {CORE_STACK.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-2 text-sm text-[#e4e4e7]"
                    >
                      <TechIcon
                        name={item}
                        className="w-4 h-4 shrink-0 text-[#a1a1aa]"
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
                    className="rounded-xl border border-white/[0.09] bg-[#141417] p-4"
                  >
                    <div className="text-2xl sm:text-3xl font-medium font-mono tabular-nums text-[#f4f4f5]">
                      {stat.value}
                    </div>
                    <div className="mt-1 text-xs text-[#a1a1aa]">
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
              <div className="font-mono text-xs text-[#71717a]">
                02 / Career timeline
              </div>
              <h2 className="text-4xl sm:text-6xl font-medium tracking-[-0.03em] md:text-right">
                <span className="text-[#f4f4f5]">Work </span>
                <span className="text-[#71717a] font-normal">Experience</span>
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
                      className="relative grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-0 items-start"
                    >
                      {/* Center Bullseye Node (Desktop) */}
                      <div
                        aria-hidden="true"
                        className="hidden md:flex absolute left-1/2 top-2 -translate-x-1/2 w-5 h-5 rounded-full border border-white/30 bg-[#111113] items-center justify-center z-10"
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{
                            backgroundColor: isOngoing ? "#EC6426" : "#a1a1aa",
                          }}
                        />
                      </div>

                      {/* Mobile Left Rail Dot */}
                      <div
                        aria-hidden="true"
                        className="md:hidden absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full border border-[#111113]"
                        style={{
                          backgroundColor: isOngoing ? "#EC6426" : "#a1a1aa",
                        }}
                      />

                      <div
                        className={
                          isLeft
                            ? "md:col-start-1 md:pr-12 md:text-right"
                            : "md:col-start-2 md:pl-12 md:text-left"
                        }
                      >
                        <div className="font-mono text-xs text-[#a1a1aa] tabular-nums">
                          {exp.period} · {exp.duration}
                        </div>
                        <h3 className="mt-2 text-xl sm:text-2xl font-medium text-[#f4f4f5]">
                          {exp.role}
                        </h3>
                        <div className="mt-1 text-sm text-[#E4A5CA]">
                          {exp.organization} · {exp.location}
                        </div>
                        <p className="mt-3 text-sm text-[#a1a1aa] leading-relaxed">
                          {exp.summary}
                        </p>

                        {idx === 0 && (
                          <div className="mt-4 pt-4 border-t border-white/[0.08] space-y-2">
                            <div className="font-mono text-xs text-[#71717a]">
                              Shipped deliverables
                            </div>
                            <ul className="space-y-1.5 text-xs text-[#d4d4d8] leading-relaxed">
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
              <div className="font-mono text-xs text-[#a1a1aa]">
                Education · {EDUCATION.degree} — {EDUCATION.institution} (
                {EDUCATION.period} · GPA {EDUCATION.gpa})
              </div>
              <div className="flex items-center gap-6">
                <a
                  href={PROFILE.cvUrl}
                  download="CV-Muhamad-Najwan.pdf"
                  className="inline-flex items-center gap-2 font-mono text-xs text-[#d4d4d8] hover:text-[#f4f4f5] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F] rounded"
                >
                  <Download className="w-4 h-4 text-[#a1a1aa]" strokeWidth={1.5} />
                  <span>Download CV</span>
                </a>
                <div className="text-2xl font-semibold tracking-tight text-[#f4f4f5]">
                  <span>najwan</span>
                  <span className="text-[#EC6426]">.</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Selected Work Showcase (#work — Sticky Stacking Deck) */}
        <section id="work" className="relative scroll-mt-16">
          {flagshipProjects.map((proj, idx) => {
            const bgClass = idx % 2 === 0 ? "bg-[#111113]" : "bg-[#141417]";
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
              <article
                key={proj.id}
                id={`work-stage-${idx}`}
                style={{ zIndex: 10 + idx }}
                className={`relative scroll-mt-16 lg:sticky lg:top-[61px] lg:h-[calc(100vh-61px)] border-t border-white/12 ${bgClass} flex flex-col lg:flex-row`}
              >
                {/* Left Sidebar (38%) */}
                <div className="lg:w-[38%] flex flex-col justify-between p-6 sm:p-10 lg:p-12 border-b lg:border-b-0 lg:border-r border-white/[0.08]">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-semibold tracking-tight text-[#f4f4f5]">
                        najwan<span className="text-[#EC6426]">.</span>
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[#71717a]">
                        {indexLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-[#a1a1aa]">
                      <button
                        type="button"
                        onClick={() => scrollToSection("about")}
                        className="hover:text-[#f4f4f5] transition-colors cursor-pointer"
                      >
                        Manifesto
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollToSection("journey")}
                        className="hover:text-[#f4f4f5] transition-colors cursor-pointer"
                      >
                        Journey
                      </button>
                    </div>
                  </div>

                  <div className="py-6 lg:py-0">
                    <h3 className="text-2xl sm:text-4xl font-medium tracking-tight text-[#f4f4f5]">
                      {proj.title}
                    </h3>
                    <div className="mt-2 font-mono text-xs text-[#E4A5CA]">
                      {proj.category}
                    </div>
                    <p className="mt-4 text-sm sm:text-base text-[#a1a1aa] leading-relaxed">
                      {proj.description}
                    </p>

                    <ul className="mt-4 space-y-1.5 text-xs sm:text-sm text-[#d4d4d8]">
                      {proj.highlights.slice(0, 2).map((hl) => (
                        <li key={hl} className="leading-relaxed">
                          — {hl}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5">
                      <div className="font-mono text-xs text-[#71717a] mb-2">
                        Tech used
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {proj.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-white/10 bg-[#18181b] font-mono text-xs text-[#d4d4d8]"
                          >
                            <TechIcon
                              name={tag}
                              className="w-4 h-4 shrink-0 text-[#a1a1aa]"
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
                        className="inline-flex items-center gap-2 rounded-lg bg-[#f4f4f5] text-[#111113] px-4 py-2 text-sm font-medium hover:bg-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F]"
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
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#18181b] px-4 py-2 text-sm text-[#f4f4f5] hover:border-white/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F]"
                        >
                          <span>Visit site</span>
                          <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 font-mono text-xs text-[#a1a1aa] tabular-nums">
                    <span>
                      {proj.period} · {proj.metricValue}
                    </span>
                    <button
                      type="button"
                      onClick={() => scrollToSection(nextTargetId)}
                      className="inline-flex items-center gap-1.5 hover:text-[#f4f4f5] transition-colors cursor-pointer"
                    >
                      <span>{nextLabel}</span>
                      <ArrowDown className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                {/* Right Visual Canvas (62%) */}
                <div className="lg:w-[62%] bg-[#161619] p-6 sm:p-10 lg:p-12 flex items-center justify-center overflow-hidden">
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
                      className="group relative w-full max-w-4xl text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F] rounded-xl"
                    >
                      {secondaryShot && primaryShot ? (
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                          <div className="relative sm:col-span-7 rounded-xl border border-white/12 bg-[#111113] overflow-hidden shadow-2xl">
                            <img
                              src={primaryShot}
                              alt={shots[0]?.caption || proj.title}
                              className="w-full aspect-[16/10] object-cover object-top"
                            />
                            {proj.videoSrc && (
                              <span className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/40 transition-colors">
                                <span className="w-12 h-12 rounded-full bg-[#f4f4f5] text-[#111113] flex items-center justify-center">
                                  <Play
                                    className="w-4 h-4 fill-current ml-0.5"
                                    strokeWidth={1.5}
                                  />
                                </span>
                              </span>
                            )}
                          </div>
                          <div className="sm:col-span-5 rounded-xl border border-white/12 bg-[#111113] overflow-hidden shadow-2xl">
                            <img
                              src={secondaryShot}
                              alt={shots[1]?.caption || proj.title}
                              className="w-full aspect-[16/10] object-cover object-top"
                            />
                          </div>
                        </div>
                      ) : (
                        primaryShot && (
                          <div className="relative rounded-xl border border-white/12 bg-[#111113] overflow-hidden shadow-2xl">
                            <img
                              src={primaryShot}
                              alt={shots[0]?.caption || proj.title}
                              className="w-full max-h-[65vh] object-cover object-top"
                            />
                            {proj.videoSrc && (
                              <span className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/40 transition-colors">
                                <span className="w-12 h-12 rounded-full bg-[#f4f4f5] text-[#111113] flex items-center justify-center">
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
            );
          })}

          {/* Additional Shipped Systems Strip */}
          <div className="relative z-20 bg-[#111113] border-t border-white/[0.08] py-16">
            <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="font-mono text-xs text-[#71717a]">
                  Additional shipped systems
                </div>
                <Link
                  href="/archive"
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-[#E4A5CA] hover:underline"
                >
                  <span>View full archive</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
              </div>

              <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {additionalProjects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => setSelectedProject(proj)}
                    className="w-full py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center text-left hover:bg-[#141417] px-3 -mx-3 rounded-lg transition-colors cursor-pointer"
                  >
                    <span className="sm:col-span-5 text-sm font-medium text-[#f4f4f5]">
                      {proj.title}
                    </span>
                    <span className="sm:col-span-3 font-mono text-xs text-[#a1a1aa]">
                      {proj.category}
                    </span>
                    <span className="sm:col-span-2 font-mono text-xs text-[#d4d4d8] tabular-nums">
                      {proj.metricValue}
                    </span>
                    <span className="sm:col-span-2 font-mono text-xs text-[#71717a] sm:text-right tabular-nums">
                      {proj.period}
                    </span>
                  </button>
                ))}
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
          <div className="lg:col-span-6 bg-[#141417] p-6 sm:p-10 lg:p-16 border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col justify-center">
            <div className="font-mono text-xs text-[#71717a] mb-8">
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
                      } p-4 flex flex-col justify-end text-left transition-opacity duration-200 hover:opacity-90 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F]`}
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
                <p className="text-xs sm:text-sm text-[#a1a1aa] leading-relaxed pb-1">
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
                      } rounded-2xl p-4 flex flex-col justify-end text-left transition-opacity duration-200 hover:opacity-90 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F]`}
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
          <div className="lg:col-span-6 bg-[#111113] p-6 sm:p-10 lg:p-16 relative overflow-hidden flex flex-col justify-between gap-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 w-96 h-96 rounded-full border border-white/[0.05]"
            />

            <div className="relative z-10 space-y-6">
              <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-[#f4f4f5]">
                Typography &amp; Credentials
              </h2>
              <p className="max-w-md text-xs sm:text-sm text-[#a1a1aa] leading-relaxed">
                Interface copy uses Inter for legible hierarchy, paired with
                JetBrains Mono for API figures and Courier New inside the
                console display.
              </p>

              <div className="border-t border-white/[0.08] pt-5">
                <div className="font-mono text-xs text-[#71717a]">
                  Inter — Interface &amp; editorial
                </div>
                <div className="mt-1.5 text-2xl sm:text-3xl font-medium tracking-tight text-[#f4f4f5]">
                  Full-Stack Engineer
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-5">
                <div className="font-mono text-xs text-[#71717a]">
                  JetBrains Mono — Primary stack
                </div>
                <div className="mt-1.5 text-base sm:text-xl font-mono text-[#FDE3CF]">
                  Next.js 16 / TypeScript / PostgreSQL
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-xs text-[#71717a]">
                    Awards, Certifications &amp; GitHub
                  </span>
                  <span className="font-mono text-xs text-[#a1a1aa] tabular-nums">
                    {githubStatusLabel}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {CREDENTIALS.slice(0, 4).map((cred) => (
                    <div
                      key={cred.id}
                      className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-xs"
                    >
                      <span className="text-[#f4f4f5] font-medium">
                        {cred.title}
                      </span>
                      <span className="font-mono text-[#71717a] shrink-0">
                        {cred.issuer}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative z-10 border-t border-white/[0.08] pt-4 flex items-center justify-between font-mono text-xs text-[#71717a]">
              <span>Foundation &amp; specs</span>
              <span className="text-[#f4f4f5] font-semibold">
                najwan<span className="text-[#EC6426]">.</span>
              </span>
            </div>
          </div>
        </section>

        {/* 6. Contact & Footer (#contact — Framed Swiss CTA Card) */}
        <footer
          id="contact"
          className="scroll-mt-16 border-t border-white/[0.08] bg-[#111113] py-20 sm:py-28"
        >
          <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-12">
              <div className="md:col-span-6">
                <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f4f5]">
                  <span>najwan</span>
                  <span className="text-[#EC6426]">.</span>
                </div>
                <div className="mt-2 font-mono text-xs text-[#71717a]">
                  {PROFILE.location}
                </div>
              </div>

              <div className="md:col-span-6 flex flex-col items-start md:items-end space-y-2 text-base sm:text-lg text-[#a1a1aa]">
                <button
                  type="button"
                  onClick={() => scrollToSection("home")}
                  className="hover:text-[#f4f4f5] transition-colors cursor-pointer"
                >
                  Index
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("about")}
                  className="hover:text-[#f4f4f5] transition-colors cursor-pointer"
                >
                  Manifesto
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("journey")}
                  className="hover:text-[#f4f4f5] transition-colors cursor-pointer"
                >
                  Journey
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("work")}
                  className="hover:text-[#f4f4f5] transition-colors cursor-pointer"
                >
                  Work
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("specs")}
                  className="hover:text-[#f4f4f5] transition-colors cursor-pointer"
                >
                  Specs
                </button>
                <Link
                  href="/archive"
                  className="hover:text-[#f4f4f5] transition-colors"
                >
                  Archive
                </Link>
              </div>
            </div>

            {/* Framed CTA Card with 4-Dot Side Rail */}
            <div className="relative rounded-2xl border border-white/15 bg-[#141417] p-6 sm:p-10 lg:p-12">
              <div
                aria-hidden="true"
                className="hidden sm:flex flex-col gap-1.5 px-1.5 py-2.5 rounded-full border border-white/15 bg-[#111113] absolute -left-3 top-1/2 -translate-y-1/2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#EC6426]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#71717a]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#71717a]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#71717a]" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7">
                  <div className="font-mono text-xs text-[#71717a]">
                    Work inquiries &amp; collaboration
                  </div>
                  <h2 className="mt-3 text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.06]">
                    <span className="text-[#f4f4f5]">Have a project</span>
                    <br />
                    <span className="text-[#71717a]">in mind?</span>
                  </h2>
                  <p className="mt-4 text-sm sm:text-base text-[#a1a1aa] max-w-md leading-relaxed">
                    Looking for a full-stack engineer to build web platforms,
                    REST APIs, or product interfaces? Let&apos;s discuss your
                    requirements.
                  </p>

                  <div className="mt-6 pt-5 border-t border-white/[0.08] flex flex-wrap items-center gap-6 text-sm text-[#d4d4d8]">
                    <a
                      href={PROFILE.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 hover:text-white transition-colors"
                    >
                      <GithubIcon className="w-4 h-4 text-[#a1a1aa]" />
                      <span>GitHub</span>
                      <ArrowUpRight className="w-4 h-4 text-[#a1a1aa]" strokeWidth={1.5} />
                    </a>
                    <a
                      href={PROFILE.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 hover:text-white transition-colors"
                    >
                      <LinkedinIcon className="w-4 h-4 text-[#a1a1aa]" />
                      <span>LinkedIn</span>
                      <ArrowUpRight className="w-4 h-4 text-[#a1a1aa]" strokeWidth={1.5} />
                    </a>
                    <Link
                      href="/archive"
                      className="inline-flex items-center gap-2 hover:text-white transition-colors"
                    >
                      <FileText className="w-4 h-4 text-[#a1a1aa]" strokeWidth={1.5} />
                      <span>Archive</span>
                      <ArrowUpRight className="w-4 h-4 text-[#a1a1aa]" strokeWidth={1.5} />
                    </Link>
                    <a
                      href={PROFILE.cvUrl}
                      download="CV-Muhamad-Najwan.pdf"
                      className="inline-flex items-center gap-2 hover:text-white transition-colors"
                    >
                      <Download className="w-4 h-4 text-[#a1a1aa]" strokeWidth={1.5} />
                      <span>Resume</span>
                      <ArrowDown className="w-4 h-4 text-[#a1a1aa]" strokeWidth={1.5} />
                    </a>
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="inline-flex items-center gap-2 hover:text-white transition-colors"
                    >
                      <Mail className="w-4 h-4 text-[#a1a1aa]" strokeWidth={1.5} />
                      <span>Email</span>
                      <ArrowUpRight className="w-4 h-4 text-[#a1a1aa]" strokeWidth={1.5} />
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-5 lg:text-right space-y-6">
                  <div>
                    <div className="font-mono text-xs text-[#71717a] mb-1">
                      Direct line
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue(PROFILE.phone, "phone")}
                      className="inline-flex items-center gap-2.5 font-mono text-lg sm:text-2xl font-medium tabular-nums text-[#f4f4f5] hover:text-[#E4A5CA] transition-colors cursor-pointer"
                    >
                      <span>
                        {copiedKey === "phone" ? "Copied" : PROFILE.phone}
                      </span>
                      {copiedKey === "phone" ? (
                        <Check className="w-4 h-4 text-[#4cc38a]" strokeWidth={1.5} />
                      ) : (
                        <Copy className="w-4 h-4 text-[#a1a1aa]" strokeWidth={1.5} />
                      )}
                    </button>
                  </div>

                  <div>
                    <div className="font-mono text-xs text-[#71717a] mb-1">
                      Email address
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue(PROFILE.email, "email")}
                      className="inline-flex items-center gap-2.5 text-lg sm:text-2xl font-medium text-[#f4f4f5] underline decoration-[#E4A5CA] decoration-2 underline-offset-[6px] hover:text-[#E4A5CA] transition-colors break-all cursor-pointer text-left lg:text-right"
                    >
                      <span>
                        {copiedKey === "email" ? "Copied" : PROFILE.email}
                      </span>
                      {copiedKey === "email" ? (
                        <Check className="w-4 h-4 text-[#4cc38a] shrink-0" strokeWidth={1.5} />
                      ) : (
                        <Copy className="w-4 h-4 text-[#a1a1aa] shrink-0" strokeWidth={1.5} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12 text-center font-mono text-xs text-[#71717a]">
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
