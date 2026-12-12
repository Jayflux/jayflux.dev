"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  Briefcase,
  Code2,
  Database,
  GraduationCap,
  Layers,
  Palette,
  Play,
  Terminal,
  Trophy,
  X,
} from "lucide-react";
import {
  CAPABILITIES,
  CREDENTIALS,
  EDUCATION,
  ENGINEERING_ACTIVITY,
  EXPERIENCES,
  FOCUS_AREAS,
  JOURNEY_MILESTONES,
  NOW_ITEMS,
  PROFILE,
  PROJECTS,
  type ProjectItem,
} from "@/data/portfolio";
import type { GitHubPayload } from "@/app/api/github/route";

export type ConsoleSectionId = "work" | "about" | "process" | "services";

const SECTION_META: Record<
  ConsoleSectionId,
  { kicker: string; title: string; subtitle: string; accent: string }
> = {
  work: {
    kicker: "01 / SELECTED WORK",
    title: "Selected Work",
    subtitle:
      "Production web applications, macOS tools, and data-intensive products built from Figma prototypes to PostgreSQL.",
    accent: "#EC6426",
  },
  about: {
    kicker: "02 / ABOUT ME",
    title: "About Muhamad Najwan",
    subtitle:
      "Final-year Informatics undergraduate at UPN \"Veteran\" Jakarta (GPA 3.90/4.00) shipping end-to-end systems.",
    accent: "#F8A91F",
  },
  process: {
    kicker: "03 / MY PROCESS",
    title: "From Architecture to Ship",
    subtitle:
      "Structured engineering workflow grounded in PRD/ERD clarity, responsive UI craft, and atomic database integrity.",
    accent: "#FDE3CF",
  },
  services: {
    kicker: "04 / WHAT I DO",
    title: "Capabilities & Stack",
    subtitle:
      "Full-stack product engineering, backend API architecture, UI/UX translation, and workflow automation.",
    accent: "#72AC43",
  },
};

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Discovery, PRD & ERD",
    detail:
      "Define clear product requirements, entity relationships, RBAC roles, and API contracts before writing code.",
  },
  {
    step: "02",
    title: "Figma to Responsive UI",
    detail:
      "Translate UI/UX prototypes into accessible, responsive Next.js 16 + React 19 + Tailwind CSS v4 interfaces.",
  },
  {
    step: "03",
    title: "Atomic APIs & PostgreSQL",
    detail:
      "Build REST endpoints with Zod validation, Prisma atomic transactions, composite indexing, and PgBouncer pooling.",
  },
  {
    step: "04",
    title: "Pipelines, QA & Ship",
    detail:
      "Automate scheduled workflows with Vercel Cron, structured Pino logging, and end-to-end production deployment.",
  },
];

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    "a[href]",
    "button:not([disabled])",
    "textarea:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    '[tabindex]:not([tabindex="-1"])',
  ].join(",");

  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => !el.hasAttribute("disabled") && el.offsetParent !== null
  );
}

export function ConsoleSectionModal({
  section,
  originElement,
  isSubModalOpen,
  githubData,
  onClose,
  onSelectProject,
}: {
  section: ConsoleSectionId | null;
  originElement: HTMLElement | null;
  isSubModalOpen: boolean;
  githubData: GitHubPayload | null;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Move initial focus inside dialog and restore to originElement on close
  useEffect(() => {
    if (!section) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 10);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      if (originElement && typeof originElement.focus === "function") {
        originElement.focus();
      }
    };
  }, [section, originElement]);

  // Escape-to-close (only when sub-modal is not open) and focus trap
  useEffect(() => {
    if (!section) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isSubModalOpen) return;

      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = getFocusableElements(dialogRef.current);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [section, isSubModalOpen, onClose]);

  if (!section) return null;

  const meta = SECTION_META[section];
  const activityFeed =
    githubData?.recentActivity && githubData.recentActivity.length > 0
      ? githubData.recentActivity
      : ENGINEERING_ACTIVITY;

  const capabilityIcons = {
    code: Code2,
    database: Database,
    palette: Palette,
    terminal: Terminal,
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="console-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm"
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-2xl border border-white/12 bg-[#161619] text-[#f4f4f5] shadow-2xl"
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-5 sm:px-7 py-5 border-b border-white/10 bg-[#161619]/95 backdrop-blur-md">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs tracking-wider text-[#a1a1aa]">
              <span
                className="inline-block w-2 h-2 rounded-full"
                style={{ backgroundColor: meta.accent }}
              />
              <span>{meta.kicker}</span>
            </div>
            <h2
              id="console-modal-title"
              className="mt-1.5 text-xl sm:text-2xl font-semibold tracking-tight text-white"
            >
              {meta.title}
            </h2>
            <p className="mt-1 text-sm text-[#a1a1aa] max-w-2xl">
              {meta.subtitle}
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/12 bg-[#1e1e22] text-xs font-mono text-[#d4d4d8] hover:text-white hover:border-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F] cursor-pointer shrink-0 transition-colors"
          >
            <span>Close</span>
            <X className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-7 space-y-8">
          {section === "work" && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PROJECTS.map((proj) => {
                  const thumbSrc =
                    proj.videoPoster || proj.screenshots?.[0]?.src || null;

                  return (
                    <article
                      key={proj.id}
                      className="rounded-xl border border-white/10 bg-[#111113] overflow-hidden flex flex-col justify-between hover:border-white/20 transition-colors"
                    >
                      {thumbSrc && (
                        <button
                          type="button"
                          onClick={() => onSelectProject(proj)}
                          aria-label={`Preview ${proj.title}`}
                          className="relative w-full aspect-[16/10] border-b border-white/10 bg-[#18181b] overflow-hidden cursor-pointer group/thumb text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F8A91F]"
                        >
                          <img
                            src={thumbSrc}
                            alt={proj.title}
                            className="w-full h-full object-cover object-top"
                          />
                          {proj.videoSrc ? (
                            <span className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover/thumb:bg-black/45 transition-colors">
                              <span className="w-10 h-10 rounded-lg bg-white text-[#111113] flex items-center justify-center">
                                <Play
                                  className="w-4 h-4 fill-current ml-0.5"
                                  strokeWidth={1.5}
                                />
                              </span>
                            </span>
                          ) : (
                            <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-md bg-[#111113]/90 border border-white/15 font-mono text-[11px] text-white opacity-0 group-hover/thumb:opacity-100 transition-opacity">
                              View preview
                            </span>
                          )}
                        </button>
                      )}

                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#a1a1aa]">
                            <span>{proj.category}</span>
                            <span>{proj.period}</span>
                          </div>
                          <h3 className="mt-1.5 text-base font-semibold text-white">
                            {proj.title}
                          </h3>
                          <p className="mt-2 text-sm text-[#a1a1aa] leading-relaxed line-clamp-3">
                            {proj.description}
                          </p>
                        </div>

                        <div className="mt-4 pt-3.5 border-t border-white/10">
                          <div className="flex flex-wrap gap-1.5 mb-3">
                            {proj.tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 rounded-md border border-white/10 bg-[#18181b] font-mono text-[11px] text-[#d4d4d8]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <div className="flex items-center justify-between gap-2 font-mono text-xs">
                            <button
                              type="button"
                              onClick={() => onSelectProject(proj)}
                              className="text-[#E4A5CA] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F] rounded cursor-pointer"
                            >
                              {proj.videoSrc
                                ? "Watch & details"
                                : "Preview & details"}
                            </button>

                            <div className="flex items-center gap-2">
                              <span className="text-white font-medium tabular-nums">
                                {proj.metricValue}
                              </span>
                              {proj.url && (
                                <a
                                  href={proj.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Open ${proj.title}`}
                                  className="p-1.5 rounded-md border border-white/10 hover:bg-[#1e1e22] text-[#a1a1aa] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F] transition-colors"
                                >
                                  <ArrowUpRight
                                    className="w-3.5 h-3.5"
                                    strokeWidth={1.5}
                                  />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-white/10 text-xs font-mono text-[#a1a1aa]">
                <span>{PROJECTS.length} documented projects</span>
                <Link
                  href="/archive"
                  className="inline-flex items-center gap-1.5 text-[#F8A91F] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F8A91F] rounded"
                >
                  <span>Open full /archive index</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </>
          )}

          {section === "about" && (
            <>
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">
                  {PROFILE.aboutHeadline}
                </h3>
                <p className="text-sm text-[#d4d4d8] leading-relaxed">
                  {PROFILE.aboutNarrative}
                </p>
                <p className="text-sm text-[#a1a1aa] leading-relaxed">
                  {PROFILE.aboutNarrativeSecondary}
                </p>
                <blockquote className="border-l-2 border-[#F8A91F]/60 pl-4 font-mono text-xs text-[#FDE3CF]">
                  {PROFILE.aboutQuote}
                </blockquote>
                <div>
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs text-[#a1a1aa] hover:text-white transition-colors"
                  >
                    {PROFILE.handle} · {PROFILE.location}
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PROFILE.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-white/10 bg-[#111113] p-4"
                  >
                    <div className="text-2xl font-semibold font-mono tabular-nums text-white">
                      {stat.value}
                    </div>
                    <div className="mt-1 font-mono text-xs text-[#a1a1aa]">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-white/10 bg-[#111113] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 font-mono text-xs text-[#F8A91F]">
                    <GraduationCap className="w-4 h-4" />
                    <span>{EDUCATION.institution}</span>
                  </div>
                  <span className="font-mono text-xs text-[#a1a1aa]">
                    {EDUCATION.period} · GPA {EDUCATION.gpa}
                  </span>
                </div>
                <p className="mt-2.5 text-sm text-[#a1a1aa] leading-relaxed">
                  {EDUCATION.summary}
                </p>
              </div>

              <div>
                <div className="font-mono text-xs text-[#a1a1aa] mb-3">
                  Awards, Scholarships &amp; Certifications
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {CREDENTIALS.map((cred) => {
                    const Icon =
                      cred.type === "Award"
                        ? Trophy
                        : cred.type === "Scholarship"
                        ? Award
                        : BadgeCheck;
                    return (
                      <div
                        key={cred.id}
                        className="rounded-xl border border-white/10 bg-[#111113] p-4"
                      >
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#a1a1aa]">
                          <span className="inline-flex items-center gap-1.5 text-[#E4A5CA]">
                            <Icon className="w-3.5 h-3.5" />
                            {cred.type}
                          </span>
                          <span>{cred.meta}</span>
                        </div>
                        <div className="mt-1.5 text-sm font-medium text-white">
                          {cred.title}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-[#a1a1aa]">
                          {cred.issuer}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs text-[#a1a1aa]">
                    Recent GitHub &amp; Engineering Activity ({PROFILE.handle})
                  </span>
                  {githubData && (
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded border border-white/10 bg-[#111113] text-[#a1a1aa]">
                      {githubData.source === "github-graphql"
                        ? `${githubData.totalContributions ?? 0} contributions`
                        : githubData.source === "github-rest"
                        ? `${githubData.publicRepos ?? 0} public repos`
                        : "CV baseline"}
                    </span>
                  )}
                </div>
                <div className="divide-y divide-white/10 border-y border-white/10">
                  {activityFeed.slice(0, 5).map((item) => (
                    <a
                      key={`${item.action}-${item.target}`}
                      href={item.href}
                      target={item.href.startsWith("http") ? "_blank" : undefined}
                      rel={
                        item.href.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="py-2.5 flex items-center justify-between gap-3 text-xs hover:bg-white/[0.03] px-2 -mx-2 rounded transition-colors"
                    >
                      <span className="truncate text-[#e4e4e7]">
                        <span className="font-mono text-[#F8A91F] mr-2">
                          {item.action}
                        </span>
                        {item.target}
                      </span>
                      <span className="font-mono text-[#a1a1aa] shrink-0">
                        {item.time}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </>
          )}

          {section === "process" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PROCESS_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-xl border border-white/10 bg-[#111113] p-5"
                  >
                    <div className="font-mono text-xs text-[#F8A91F]">
                      Phase {item.step}
                    </div>
                    <h3 className="mt-1.5 text-base font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#a1a1aa] leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <div className="font-mono text-xs text-[#a1a1aa] mb-3">
                  Engineering Experience
                </div>
                <div className="space-y-3">
                  {EXPERIENCES.map((exp) => (
                    <div
                      key={exp.id}
                      className="rounded-xl border border-white/10 bg-[#111113] p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#a1a1aa]">
                        <span className="inline-flex items-center gap-1.5 text-white">
                          <Briefcase className="w-3.5 h-3.5 text-[#EC6426]" />
                          {exp.role} · {exp.organization}
                        </span>
                        <span>{exp.period}</span>
                      </div>
                      <p className="mt-2 text-sm text-[#a1a1aa] leading-relaxed">
                        {exp.summary}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {exp.tech.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded border border-white/10 bg-[#18181b] font-mono text-[11px] text-[#d4d4d8]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="font-mono text-xs text-[#a1a1aa] mb-3">
                  Milestone Timeline
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {JOURNEY_MILESTONES.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-lg border border-white/10 bg-[#111113] p-3.5"
                    >
                      <div className="flex items-center gap-2 font-mono text-[11px] text-[#a1a1aa]">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: m.color }}
                        />
                        <span>{m.date}</span>
                      </div>
                      <div className="mt-1 text-sm font-medium text-white">
                        {m.title}
                      </div>
                      <div className="mt-0.5 text-xs text-[#a1a1aa]">
                        {m.subtitle}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {section === "services" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {CAPABILITIES.map((cap) => {
                  const Icon = capabilityIcons[cap.icon];
                  return (
                    <div
                      key={cap.title}
                      className="rounded-xl border border-white/10 bg-[#111113] p-5"
                    >
                      <div className="w-9 h-9 rounded-lg border border-white/10 bg-[#18181b] flex items-center justify-center mb-3.5 text-[#72AC43]">
                        <Icon className="w-4 h-4" strokeWidth={1.6} />
                      </div>
                      <h3 className="text-base font-semibold text-white">
                        {cap.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#a1a1aa] leading-relaxed">
                        {cap.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div>
                <div className="font-mono text-xs text-[#a1a1aa] mb-3 inline-flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Technical Stack</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {FOCUS_AREAS.map((area) => (
                    <div
                      key={area.title}
                      className="rounded-xl border border-white/10 bg-[#111113] p-4"
                    >
                      <div className="text-sm font-medium text-white mb-2.5">
                        {area.title}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {area.skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded border border-white/10 bg-[#18181b] font-mono text-[11px] text-[#d4d4d8]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="font-mono text-xs text-[#a1a1aa] mb-3">
                  Current Focus
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {NOW_ITEMS.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-white/10 bg-[#111113] p-4"
                    >
                      <div className="font-mono text-[11px] uppercase tracking-wider text-[#E4A5CA]">
                        {item.label}
                      </div>
                      <div className="mt-1 text-sm text-[#e4e4e7]">
                        {item.title}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
