"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/gsap";

export type ConsoleTargetSection =
  | "work"
  | "about"
  | "journey"
  | "specs"
  | "contact";

interface ConsoleKeySpec {
  id: string;
  label: string;
  sublabel: string;
  cx: number;
  cy: number;
  w: number;
  h: number;
  faceColor: string;
  faceHighlight: string;
  baseColor: string;
  inkColor: string;
  screenTitle: string;
  screenDesc: string;
  targetSection: ConsoleTargetSection;
  isContact?: boolean;
  isWide?: boolean;
}

/** Fired on window when a console key is hovered or focused; detail: { faceColor }. */
export const CONSOLE_KEY_EVENT = "console:key";

export const CONSOLE_KEYS: ConsoleKeySpec[] = [
  // Top row (5 large switches: P O R T F)
  {
    id: "key-p",
    label: "P",
    sublabel: "SELECTED WORK",
    cx: 379,
    cy: 590,
    w: 156,
    h: 130,
    faceColor: "#EC6426",
    faceHighlight: "#F57D44",
    baseColor: "#AD4017",
    inkColor: "#66271B",
    screenTitle: "Selected Work",
    screenDesc: "Production web systems, Next.js 16 & PostgreSQL.",
    targetSection: "work",
  },
  {
    id: "key-o1",
    label: "O",
    sublabel: "ABOUT ME",
    cx: 580,
    cy: 580,
    w: 156,
    h: 130,
    faceColor: "#F8A91F",
    faceHighlight: "#FBB946",
    baseColor: "#BC7512",
    inkColor: "#66271B",
    screenTitle: "About Me",
    screenDesc: "Informatics @ UPNVJ (3.90 GPA) · Full-Stack Engineer.",
    targetSection: "about",
  },
  {
    id: "key-r",
    label: "R",
    sublabel: "MY JOURNEY",
    cx: 782,
    cy: 570,
    w: 156,
    h: 130,
    faceColor: "#FDE3CF",
    faceHighlight: "#FFF0E4",
    baseColor: "#CAA58A",
    inkColor: "#66271B",
    screenTitle: "My Journey",
    screenDesc: "Work experience, internships & leadership timeline.",
    targetSection: "journey",
  },
  {
    id: "key-t",
    label: "T",
    sublabel: "SPECS & STACK",
    cx: 982,
    cy: 559,
    w: 156,
    h: 130,
    faceColor: "#2E573A",
    faceHighlight: "#3A6B48",
    baseColor: "#193A23",
    inkColor: "#FDE3CF",
    screenTitle: "Specs & Stack",
    screenDesc: "Core palette, typography, credentials & GitHub live.",
    targetSection: "specs",
  },
  {
    id: "key-f",
    label: "F",
    sublabel: "EXPLORE",
    cx: 1184,
    cy: 548,
    w: 156,
    h: 130,
    faceColor: "#72AC43",
    faceHighlight: "#86BE58",
    baseColor: "#487A26",
    inkColor: "#66271B",
    screenTitle: "Explore",
    screenDesc: "TikTok Analytics, UseMe macOS, Juki Fish Farm & more.",
    targetSection: "work",
  },
  // Lower row (5 smaller switches: O L I O ★ + long LET'S TALK bar)
  {
    id: "key-o2",
    label: "O",
    sublabel: "MANIFESTO",
    cx: 355,
    cy: 783,
    w: 98,
    h: 108,
    faceColor: "#E4A5CA",
    faceHighlight: "#EEBBD9",
    baseColor: "#B76F9B",
    inkColor: "#66271B",
    screenTitle: "Manifesto",
    screenDesc: "EBIFEST 3rd Place, GenBi Awardee & CircleAnakUPN.",
    targetSection: "about",
  },
  {
    id: "key-l",
    label: "L",
    sublabel: "EXPERIENCE",
    cx: 479,
    cy: 776,
    w: 98,
    h: 108,
    faceColor: "#66271B",
    faceHighlight: "#7D3325",
    baseColor: "#40150E",
    inkColor: "#FDE3CF",
    screenTitle: "Experience",
    screenDesc: "TikTok Analytics, Kimia Farma & CircleAnakUPN.",
    targetSection: "journey",
  },
  {
    id: "key-i",
    label: "I",
    sublabel: "CORE STACK",
    cx: 602,
    cy: 770,
    w: 98,
    h: 108,
    faceColor: "#EC6426",
    faceHighlight: "#F57D44",
    baseColor: "#AD4017",
    inkColor: "#66271B",
    screenTitle: "Core Stack",
    screenDesc: "Type safety, query optimization & zero-discrepancy math.",
    targetSection: "specs",
  },
  {
    id: "key-o3",
    label: "O",
    sublabel: "SAY HELLO",
    cx: 728,
    cy: 763,
    w: 98,
    h: 108,
    faceColor: "#F8A91F",
    faceHighlight: "#FBB946",
    baseColor: "#BC7512",
    inkColor: "#66271B",
    screenTitle: "Say Hello",
    screenDesc: "Open to full-stack engineering roles & collaborations.",
    targetSection: "contact",
    isContact: true,
  },
  {
    id: "key-star",
    label: "✦",
    sublabel: "PORTFOLIO",
    cx: 852,
    cy: 756,
    w: 98,
    h: 108,
    faceColor: "#E4A5CA",
    faceHighlight: "#EEBBD9",
    baseColor: "#B76F9B",
    inkColor: "#66271B",
    screenTitle: "Explore my portfolio",
    screenDesc: "Open selected case studies & production deployments.",
    targetSection: "work",
  },
  {
    id: "key-contact",
    label: "↵",
    sublabel: "LET'S TALK",
    cx: 1135,
    cy: 745,
    w: 374,
    h: 112,
    faceColor: "#252525",
    faceHighlight: "#323236",
    baseColor: "#101010",
    inkColor: "#FFFFFF",
    screenTitle: "Let's Talk",
    screenDesc: "muhamadnajwan20@gmail.com · Start a conversation.",
    targetSection: "contact",
    isContact: true,
    isWide: true,
  },
];

const DEFAULT_SCREEN_DESC = "A curious mind. A world of possibilities.";

export function PortfolioConsole({
  displayName,
  onNavigateSection,
}: {
  displayName: string;
  onNavigateSection: (section: ConsoleTargetSection) => void;
}) {
  const cleanName = displayName.trim() || "Najwan";
  const defaultTitle = `${cleanName}'s portfolio`;

  const [reducedMotion, setReducedMotion] = useState(false);
  const [targetTitle, setTargetTitle] = useState(defaultTitle);
  const [visibleCount, setVisibleCount] = useState(0);
  const [screenDesc, setScreenDesc] = useState(DEFAULT_SCREEN_DESC);
  const [isTyping, setIsTyping] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [focusedKeyId, setFocusedKeyId] = useState<string | null>(null);
  const [waveTick, setWaveTick] = useState(0);

  const typingTimerRef = useRef<number | null>(null);
  const restoreTimerRef = useRef<number | null>(null);
  const activeKeyRef = useRef<{ title: string; desc: string }>({
    title: "",
    desc: "",
  });

  const clearTimers = useCallback(() => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
      restoreTimerRef.current = null;
    }
  }, []);

  const startTyping = useCallback(
    (nextTitle: string, nextDesc: string, initialPauseMs: number) => {
      if (
        activeKeyRef.current.title === nextTitle &&
        activeKeyRef.current.desc === nextDesc
      ) {
        return;
      }

      clearTimers();
      activeKeyRef.current = { title: nextTitle, desc: nextDesc };
      setTargetTitle(nextTitle);
      setScreenDesc(nextDesc);

      if (prefersReducedMotion()) {
        setVisibleCount(nextTitle.length);
        setIsTyping(false);
        return;
      }

      setVisibleCount(0);
      setIsTyping(true);

      let index = 0;
      const step = () => {
        index += 1;
        setVisibleCount(index);
        if (index < nextTitle.length) {
          typingTimerRef.current = window.setTimeout(step, 110);
        } else {
          setIsTyping(false);
          typingTimerRef.current = null;
        }
      };

      typingTimerRef.current = window.setTimeout(step, initialPauseMs);
    },
    [clearTimers]
  );

  // Initial load & displayName updates
  useEffect(() => {
    const rm = prefersReducedMotion();
    setReducedMotion(rm);
    startTyping(defaultTitle, DEFAULT_SCREEN_DESC, 350);
    return () => clearTimers();
  }, [defaultTitle, startTyping, clearTimers]);

  // Idle pop wave every 7 seconds, paused during interaction/focus/hidden tab
  useEffect(() => {
    if (reducedMotion || isInteracting || focusedKeyId !== null) {
      return;
    }

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setWaveTick((prev) => prev + 1);
      }
    }, 7000);

    return () => window.clearInterval(interval);
  }, [reducedMotion, isInteracting, focusedKeyId]);

  const handleKeyEnter = (key: ConsoleKeySpec) => {
    setIsInteracting(true);
    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
      restoreTimerRef.current = null;
    }
    startTyping(key.screenTitle, key.screenDesc, 55);
    window.dispatchEvent(
      new CustomEvent(CONSOLE_KEY_EVENT, { detail: { faceColor: key.faceColor } })
    );
  };

  const handleKeyLeave = () => {
    setIsInteracting(false);
    if (focusedKeyId !== null) return;
    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
    }
    restoreTimerRef.current = window.setTimeout(() => {
      startTyping(defaultTitle, DEFAULT_SCREEN_DESC, 80);
    }, 350);
  };

  const handleKeyFocus = (key: ConsoleKeySpec) => {
    setFocusedKeyId(key.id);
    handleKeyEnter(key);
  };

  const handleKeyBlur = () => {
    setFocusedKeyId(null);
    setIsInteracting(false);
    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
    }
    restoreTimerRef.current = window.setTimeout(() => {
      startTyping(defaultTitle, DEFAULT_SCREEN_DESC, 80);
    }, 350);
  };

  const shownTitle = reducedMotion
    ? targetTitle
    : targetTitle.slice(0, visibleCount);

  return (
    <div className="w-full max-w-[1040px] mx-auto select-none">
      <div
        className="relative w-full aspect-[1536/1024]"
        style={{ containerType: "inline-size" }}
      >
        {/* High-Resolution Device Reference Artwork */}
        <img
          src="/device-reference.png"
          alt="Interactive Portfolio Console hardware"
          draggable={false}
          className="w-full h-full object-contain pointer-events-none console-device-mask"
        />

        {/* Lid Terminal Display (PDF Page 7 exact coordinates) */}
        <div
          style={{
            left: "21.8%",
            top: "17.9%",
            width: "56.9%",
            height: "15.3%",
            transform: "rotate(-3deg) skewX(5deg)",
            fontFamily: '"Courier New", Courier, monospace',
          }}
          className="absolute flex flex-col justify-between px-[2.4cqw] py-[1.4cqw] overflow-hidden pointer-events-none"
        >
          <div className="flex items-center justify-between text-[1.08cqw] tracking-[0.14em] uppercase text-gold/90">
            <span>{cleanName.toUpperCase()} / CREATIVE INDEX</span>
            <span className="tabular-nums">
              {isTyping ? "TYPING" : "READY"}
            </span>
          </div>

          <div
            aria-label={targetTitle}
            className="font-bold text-cream leading-[1.1] tracking-tight truncate"
            style={{
              fontSize: "3.35cqw",
              textShadow: "0 0 10px rgba(253, 227, 207, 0.2)",
            }}
          >
            <span>{shownTitle}</span>
            <span
              aria-hidden="true"
              className={`inline-block align-baseline ml-[0.25cqw] w-[0.5cqw] h-[2.75cqw] bg-gold ${
                reducedMotion ? "" : "console-caret-blink"
              }`}
            />
          </div>

          <div className="text-[1.22cqw] text-[#9ca3af] truncate">
            {screenDesc}
          </div>
        </div>

        {/* 11 Interactive Mechanical Keycaps (PDF Page 4, 5, 7) */}
        {CONSOLE_KEYS.map((key, idx) => {
          const leftPct = ((key.cx - key.w / 2) / 1536) * 100;
          const topPct = ((key.cy - key.h / 2) / 1024) * 100;
          const widthPct = (key.w / 1536) * 100;
          const heightPct = (key.h / 1024) * 100;

          const idleWaveActive =
            !reducedMotion &&
            !isInteracting &&
            focusedKeyId === null &&
            waveTick > 0;

          const commonStyle: React.CSSProperties = {
            left: `${leftPct}%`,
            top: `${topPct}%`,
            width: `${widthPct}%`,
            height: `${heightPct}%`,
            transform: "rotate(-3.2deg) skewX(4.8deg)",
            transformOrigin: "center center",
          };

          const commonClasses =
            "group/key absolute cursor-pointer rounded-[1.1cqw] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background";

          const innerKeycap = (
            <>
              {/* Anchored Key Base / Sidewall inside well */}
              <span
                aria-hidden="true"
                style={{ backgroundColor: key.baseColor }}
                className="absolute inset-0 rounded-[1.1cqw] shadow-[0_0.65cqw_1.1cqw_rgba(0,0,0,0.72)]"
              />

              {/* Sculpted Rising Keycap Face */}
              <span
                key={idleWaveActive ? `wave-${waveTick}` : "static"}
                aria-hidden="true"
                style={{
                  background: `linear-gradient(180deg, ${key.faceHighlight} 0%, ${key.faceColor} 68%, ${key.faceColor} 100%)`,
                  color: key.inkColor,
                  animationDelay: idleWaveActive ? `${idx * 85}ms` : undefined,
                  boxShadow:
                    "inset 0 1px 0 rgba(255,255,255,0.34), inset 0 -0.28cqw 0.45cqw rgba(0,0,0,0.22), 0 0.35cqw 0.7cqw rgba(0,0,0,0.45)",
                }}
                className={`console-key-face absolute inset-0 rounded-[1.1cqw] border border-black/20 flex flex-col justify-between p-[0.92cqw] text-left ${
                  idleWaveActive ? "console-key-pop" : ""
                }`}
              >
                {key.isWide ? (
                  <span className="flex items-center justify-between w-full h-full px-[0.9cqw]">
                    <span className="text-[2.1cqw] font-semibold leading-none">
                      {key.label}
                    </span>
                    <span className="font-mono text-[1.15cqw] font-bold tracking-[0.14em]">
                      {key.sublabel}
                    </span>
                  </span>
                ) : (
                  <>
                    <span
                      className={`font-sans font-bold leading-none tracking-tight ${
                        key.w > 120 ? "text-[2.7cqw]" : "text-[1.95cqw]"
                      }`}
                    >
                      {key.label}
                    </span>
                    <span className="font-mono text-[0.72cqw] font-semibold tracking-[0.04em] opacity-85 truncate">
                      {key.sublabel}
                    </span>
                  </>
                )}
              </span>
            </>
          );

          if (key.isContact || key.targetSection === "contact") {
            return (
              <a
                key={key.id}
                href="#contact"
                aria-label={`${key.sublabel} — Jump to contact`}
                onMouseEnter={() => handleKeyEnter(key)}
                onMouseLeave={handleKeyLeave}
                onFocus={() => handleKeyFocus(key)}
                onBlur={handleKeyBlur}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection("contact");
                }}
                style={commonStyle}
                className={commonClasses}
              >
                {innerKeycap}
              </a>
            );
          }

          const sectionId = key.targetSection;
          return (
            <button
              key={key.id}
              type="button"
              aria-label={`${key.sublabel} — Jump to ${key.screenTitle}`}
              onMouseEnter={() => handleKeyEnter(key)}
              onMouseLeave={handleKeyLeave}
              onFocus={() => handleKeyFocus(key)}
              onBlur={handleKeyBlur}
              onClick={() => onNavigateSection(sectionId)}
              style={commonStyle}
              className={commonClasses}
            >
              {innerKeycap}
            </button>
          );
        })}
      </div>
    </div>
  );
}
