"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Briefcase,
  Trophy,
} from "lucide-react";
import {
  CREDENTIALS,
  PROFILE,
  PROJECTS,
  type ProjectItem,
} from "@/data/portfolio";
import { Navbar } from "@/components/Navbar";
import { CommandPalette } from "@/components/CommandPalette";
import { ProjectDetailModal } from "@/components/ProjectDetailModal";
import { TechIcon } from "@/components/BrandIcons";

type FilterKind = "all" | "projects" | "credentials";

export default function ArchivePage() {
  const [commandOpen, setCommandOpen] = useState(false);
  const [filter, setFilter] = useState<FilterKind>("all");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const showProjects = useMemo(
    () => filter === "all" || filter === "projects",
    [filter]
  );
  const showCredentials = useMemo(
    () => filter === "all" || filter === "credentials",
    [filter]
  );

  return (
    <div className="relative min-h-screen bg-background text-foreground selection:bg-accent-pink selection:text-background">
      <Navbar onOpenCommand={() => setCommandOpen(true)} />
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-4 sm:px-8 pt-12 sm:pt-16 pb-24 focus:outline-none">
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-pink rounded"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back to portfolio</span>
          </Link>
        </div>

        <div className="font-mono text-xs text-subtle-foreground mb-3">
          Archive / Index
        </div>
        <h1 className="font-display text-4xl sm:text-6xl tracking-[-0.035em] leading-[1.02] text-foreground">
          Case Studies &amp; Credentials
        </h1>
        <p className="mt-4 text-base text-muted-foreground max-w-2xl leading-relaxed">
          Complete engineering archive of {PROFILE.fullName} — production systems,
          architectural highlights, national competitions, and verified
          certifications.
        </p>

        <div className="mt-8 flex flex-wrap gap-2">
          {(
            [
              {
                id: "all",
                label: `All (${PROJECTS.length + CREDENTIALS.length})`,
              },
              { id: "projects", label: `Case studies (${PROJECTS.length})` },
              {
                id: "credentials",
                label: `Awards & certs (${CREDENTIALS.length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-2 rounded-lg text-xs font-mono border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-pink ${
                filter === tab.id
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {showProjects && (
          <section className="mt-12">
            <div className="font-mono text-xs text-subtle-foreground mb-6">
              Engineering case studies
            </div>
            <div className="space-y-6">
              {PROJECTS.map((proj) => (
                <article
                  key={proj.id}
                  className="rounded-xl border border-border bg-card p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-subtle-foreground">
                    <span className="inline-flex items-center gap-2">
                      <Briefcase className="w-4 h-4" strokeWidth={1.5} />
                      {proj.category}
                    </span>
                    <span className="tabular-nums">{proj.period}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-xl font-medium text-foreground">{proj.title}</h2>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs px-2 py-1 rounded-md border border-border bg-muted text-muted-foreground tabular-nums">
                        {proj.metricLabel}: {proj.metricValue}
                      </span>
                      {proj.url && (
                        <a
                          href={proj.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 font-mono text-xs px-2 py-1 rounded-md border border-border text-foreground hover:bg-muted transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-pink"
                        >
                          <span>Open</span>
                          <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                        </a>
                      )}
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                    {proj.description}
                  </p>

                  {proj.videoSrc && (
                    <div className="mt-5 rounded-lg overflow-hidden border border-border bg-black">
                      <video
                        controls
                        playsInline
                        preload="metadata"
                        poster={proj.videoPoster}
                        src={proj.videoSrc}
                        className="w-full max-h-[380px] object-contain mx-auto"
                      />
                    </div>
                  )}

                  {!proj.videoSrc &&
                    proj.screenshots &&
                    proj.screenshots.length > 0 && (
                      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {proj.screenshots.map((shot) => (
                          <button
                            key={shot.src}
                            type="button"
                            onClick={() => setSelectedProject(proj)}
                            className="group rounded-lg overflow-hidden border border-border bg-background text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-pink"
                          >
                            <div className="aspect-[16/10] overflow-hidden">
                              <img
                                src={shot.src}
                                alt={shot.caption}
                                className="w-full h-full object-cover object-top"
                              />
                            </div>
                            <div className="px-3 py-2 font-mono text-xs text-muted-foreground truncate">
                              {shot.caption}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                  <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                    {proj.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-subtle-foreground shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-2">
                      {proj.tags.map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-2 px-2 py-1 rounded-md border border-border bg-background font-mono text-xs text-muted-foreground"
                        >
                          <TechIcon name={t} className="w-4 h-4 shrink-0 text-subtle-foreground" />
                          <span>{t}</span>
                        </span>
                      ))}
                    </div>
                    {(proj.screenshots?.length || proj.videoSrc) && (
                      <button
                        type="button"
                        onClick={() => setSelectedProject(proj)}
                        className="font-mono text-xs text-accent-pink hover:underline cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-pink rounded"
                      >
                        Inspect full view →
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {showCredentials && (
          <section className="mt-12">
            <div className="font-mono text-xs text-subtle-foreground mb-6">
              Awards &amp; certifications
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CREDENTIALS.map((cred) => {
                const Icon =
                  cred.type === "Award"
                    ? Trophy
                    : cred.type === "Scholarship"
                    ? Award
                    : BadgeCheck;
                return (
                  <article
                    key={cred.id}
                    className="rounded-xl border border-border bg-card p-6 flex flex-col"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-xs text-subtle-foreground">
                      <span className="inline-flex items-center gap-2">
                        <Icon className="w-4 h-4" strokeWidth={1.5} />
                        {cred.type}
                      </span>
                      <span>{cred.meta}</span>
                    </div>
                    <h3 className="mt-3 text-lg font-medium text-foreground">{cred.title}</h3>
                    <div className="mt-1 font-mono text-xs text-subtle-foreground">
                      {cred.issuer}
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground leading-relaxed flex-1">
                      {cred.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {cred.tags.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-1 rounded-md border border-border bg-background font-mono text-xs text-muted-foreground"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
