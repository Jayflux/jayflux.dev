"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, Film, Image as ImageIcon, X } from "lucide-react";
import type { ProjectItem } from "@/data/portfolio";
import { TechIcon } from "./BrandIcons";

export function ProjectDetailModal({
  project,
  onClose,
}: {
  project: ProjectItem | null;
  onClose: () => void;
}) {
  const [activeShot, setActiveShot] = useState(0);
  const [viewMode, setViewMode] = useState<"video" | "screenshots">("screenshots");
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    if (!project) return;
    setActiveShot(0);
    setVideoFailed(false);
    setViewMode(project.videoSrc ? "video" : "screenshots");
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, onClose]);

  if (!project) return null;

  const screenshots = project.screenshots || [];
  const hasVideo = Boolean(project.videoSrc) && !videoFailed;
  const currentShot = screenshots[activeShot] || screenshots[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} details`}
      onClick={onClose}
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6 bg-[#070b18]/75 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-lg border border-rule bg-popover text-popover-foreground shadow-[0_24px_64px_rgba(4,8,20,0.45)]"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 border-b border-border bg-popover/95">
          <div className="min-w-0">
            <div className="font-mono text-xs text-subtle-foreground">
              {project.category} · {project.period}
            </div>
            <h3 className="text-lg sm:text-xl font-medium truncate">
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="w-9 h-9 rounded border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Media Mode Toggle (if both video & screenshots exist) */}
          {hasVideo && screenshots.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode("video")}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono border cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-pink ${
                  viewMode === "video"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                <Film className="w-4 h-4" strokeWidth={1.5} />
                <span>{project.videoLabel || "Demo video"}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("screenshots")}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono border cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-pink ${
                  viewMode === "screenshots"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                <ImageIcon className="w-4 h-4" strokeWidth={1.5} />
                <span>{screenshots.length > 1 ? `Screenshots (${screenshots.length})` : "Preview frame"}</span>
              </button>
            </div>
          )}

          {/* Video Player */}
          {hasVideo && viewMode === "video" ? (
            <div className="rounded-xl overflow-hidden border border-border bg-black">
              <video
                controls
                playsInline
                preload="metadata"
                poster={project.videoPoster}
                src={project.videoSrc}
                onError={() => setVideoFailed(true)}
                className="w-full max-h-[440px] object-contain mx-auto"
              />
            </div>
          ) : currentShot ? (
            <div className="space-y-3">
              <div className="rounded-xl overflow-hidden border border-border bg-muted/30">
                <img
                  src={currentShot.src}
                  alt={currentShot.caption}
                  className="w-full max-h-[420px] object-cover object-top"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-muted-foreground">
                  {currentShot.caption}
                </span>
                {screenshots.length > 1 && (
                  <div className="flex items-center gap-2">
                    {screenshots.map((shot, idx) => (
                      <button
                        key={shot.src}
                        type="button"
                        onClick={() => setActiveShot(idx)}
                        className={`px-2.5 py-1 rounded-md font-mono text-xs border cursor-pointer transition-colors ${
                          activeShot === idx
                            ? "bg-primary text-primary-foreground border-primary"
                            : "border-border text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        View {idx + 1}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {/* Description & Highlights */}
          <div className="space-y-4">
            <p className="text-sm sm:text-base text-foreground leading-relaxed">
              {project.description}
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {project.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 leading-relaxed">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-subtle-foreground shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tags & External Links */}
          <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {project.tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-2 px-2 py-1 rounded-md border border-border bg-card font-mono text-xs text-muted-foreground"
                >
                  <TechIcon name={t} className="w-4 h-4 shrink-0 text-subtle-foreground" />
                  <span>{t}</span>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-3">
              {project.url && (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-xs font-mono font-medium hover:opacity-90 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-pink"
                >
                  <span>
                    {project.repoUrl
                      ? "Open GitHub repo"
                      : project.videoUrl
                      ? "Open original reel"
                      : "Visit live site"}
                  </span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
