"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/gsap";

export type ConsoleTargetSection =
  | "work"
  | "about"
  | "journey"
  | "specs"
  | "contact";

export interface ConsoleKeySpec {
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
  isSakuraNovelty?: boolean;
}

/** Fired on window when a console key is hovered or focused; detail: { faceColor }. */
export const CONSOLE_KEY_EVENT = "console:key";

/*
 * Akko World Tour Tokyo R2 keycap colourways (every ink/face pairing verified >= WCAG AA):
 * - Porcelain PBT white (#FFFDFB) with deep sakura rose (#A93255), Fuji indigo (#162647), or Asagi teal (#166677)
 * - Sakura blush pink (#F2A8BA) with deep plum ink (#56142A, 7.25:1)
 * - Asagi Tokyo teal (#6CC6D6) with deep ocean ink (#09313B, 7.06:1)
 * - Fuji indigo spacebar/enter (#162647) with porcelain ivory (#FFFDFB) & sakura torii novelty glyph (#F3A6BA)
 */
const PORCELAIN = {
  faceColor: "#FFFDFB",
  faceHighlight: "#FFFFFF",
  baseColor: "#DECAC6",
};

const SAKURA = {
  faceColor: "#F2A8BA",
  faceHighlight: "#F8C2D0",
  baseColor: "#C57489",
  inkColor: "#56142A",
};

const ASAGI = {
  faceColor: "#6CC6D6",
  faceHighlight: "#8AD6E3",
  baseColor: "#3D92A2",
  inkColor: "#09313B",
};

const FUJI = {
  faceColor: "#162647",
  faceHighlight: "#233A68",
  baseColor: "#0A142B",
  inkColor: "#FFFDFB",
};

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
    ...PORCELAIN,
    inkColor: "#A93255",
    screenTitle: "Selected Work",
    screenDesc: "Production web systems, Next.js 16 & PostgreSQL",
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
    ...SAKURA,
    screenTitle: "About Me",
    screenDesc: "Informatics @ UPNVJ (3.90 GPA) · Full-stack engineer",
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
    ...PORCELAIN,
    inkColor: "#162647",
    screenTitle: "My Journey",
    screenDesc: "Work experience, internships & leadership timeline",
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
    ...ASAGI,
    screenTitle: "Specs & Stack",
    screenDesc: "Capabilities, full tech stack, credentials & GitHub",
    targetSection: "specs",
  },
  {
    id: "key-f",
    label: "F",
    sublabel: "PROJECTS",
    cx: 1184,
    cy: 548,
    w: 156,
    h: 130,
    ...PORCELAIN,
    inkColor: "#166677",
    screenTitle: "Shipped Systems",
    screenDesc: "TikTok Analytics, Use Me macOS, Juki Fish Farm & more",
    targetSection: "work",
  },
  // Lower row (5 smaller switches: O L I O + sakura novelty + Fuji indigo Torii Enter bar)
  {
    id: "key-o2",
    label: "O",
    sublabel: "MANIFESTO",
    cx: 355,
    cy: 783,
    w: 98,
    h: 108,
    ...SAKURA,
    screenTitle: "Manifesto",
    screenDesc: "EBIFEST 3rd Place, GenBi Awardee & CircleAnakUPN",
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
    ...PORCELAIN,
    inkColor: "#A93255",
    screenTitle: "Experience",
    screenDesc: "TikTok Analytics, Kimia Farma & CircleAnakUPN",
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
    ...PORCELAIN,
    inkColor: "#162647",
    screenTitle: "Core Stack",
    screenDesc: "Type safety, query optimization & zero-discrepancy math",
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
    ...ASAGI,
    screenTitle: "Say Hello",
    screenDesc: "Open to full-stack engineering roles & collaborations",
    targetSection: "contact",
    isContact: true,
  },
  {
    id: "key-sakura",
    label: "✿",
    sublabel: "PORTFOLIO",
    cx: 852,
    cy: 756,
    w: 98,
    h: 108,
    ...SAKURA,
    screenTitle: "Explore Portfolio",
    screenDesc: "Open selected case studies & production deployments",
    targetSection: "work",
    isSakuraNovelty: true,
  },
  {
    id: "key-contact",
    label: "↵",
    sublabel: "LET'S TALK",
    cx: 1135,
    cy: 745,
    w: 374,
    h: 112,
    ...FUJI,
    screenTitle: "Let's Talk",
    screenDesc: "muhamadnajwan20@gmail.com · Start a conversation",
    targetSection: "contact",
    isContact: true,
    isWide: true,
  },
];

const DEFAULT_SCREEN_DESC =
  "Full-stack web systems, REST APIs & native macOS apps";

function ToriiNoveltyGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 40"
      className="w-[3.1cqw] h-[2.6cqw] shrink-0 text-[#F3A6BA]"
      fill="currentColor"
    >
      <path d="M2 5.5C14 2.5 34 2.5 46 5.5V9.2C34 6.8 14 6.8 2 9.2V5.5Z" />
      <rect x="6" y="13.5" width="36" height="3.2" rx="1" />
      <rect x="11" y="7.5" width="4" height="31.5" rx="0.8" />
      <rect x="33" y="7.5" width="4" height="31.5" rx="0.8" />
      <rect x="22.3" y="7.5" width="3.4" height="6.8" rx="0.6" />
    </svg>
  );
}

function SakuraNoveltyGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 28"
      className="w-[2.1cqw] h-[2.1cqw]"
      fill="currentColor"
    >
      <path d="M14 2.6c1.9 2.4 2.9 5.1 1.6 7.9-.6 1.2-1.6 1.9-1.6 1.9s-1-.7-1.6-1.9C11.1 7.7 12.1 5 14 2.6Z" />
      <path d="M24.8 10.5c-1.7 2.5-3.9 4.3-7 3.9-1.3-.2-2.3-.9-2.3-.9s.4-1.2 1.3-2.1c2.2-2.1 5.1-2 8-.9Z" />
      <path d="M20.7 23.2c-2.9-.9-5.3-2.4-5.9-5.5-.2-1.3.1-2.5.1-2.5s1.2 0 2.4.6c2.7 1.4 3.5 4.2 3.4 7.4Z" />
      <path d="M7.3 23.2c-.1-3.2.7-6 3.4-7.4 1.2-.6 2.4-.6 2.4-.6s.3 1.2.1 2.5c-.6 3.1-3 4.6-5.9 5.5Z" />
      <path d="M3.2 10.5c2.9-1.1 5.8-1.2 8 .9.9.9 1.3 2.1 1.3 2.1s-1 .7-2.3.9c-3.1.4-5.3-1.4-7-3.9Z" />
      <circle cx="14" cy="14" r="1.8" opacity="0.65" />
    </svg>
  );
}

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
          typingTimerRef.current = window.setTimeout(step, 95);
        } else {
          setIsTyping(false);
          typingTimerRef.current = null;
        }
      };

      typingTimerRef.current = window.setTimeout(step, initialPauseMs);
    },
    [clearTimers]
  );

  useEffect(() => {
    const rm = prefersReducedMotion();
    setReducedMotion(rm);
    startTyping(defaultTitle, DEFAULT_SCREEN_DESC, 320);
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
    startTyping(key.screenTitle, key.screenDesc, 50);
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
    <div className="w-full max-w-[1000px] mx-auto select-none">
      <div
        className="relative w-full aspect-[1536/1024]"
        style={{ containerType: "inline-size" }}
      >
        {/* Nano Banana Akko World Tour Tokyo Hardware Console Render */}
        <img
          src="/tokyo/console-sakura.png"
          alt="Akko World Tour Tokyo interactive mechanical portfolio console"
          draggable={false}
          className="w-full h-full object-contain pointer-events-none drop-shadow-[0_20px_36px_rgba(122,42,68,0.22)] dark:drop-shadow-[0_26px_52px_rgba(4,8,20,0.68)]"
        />

        {/* Lid Fuji-Indigo OLED Terminal Display */}
        <div
          style={{
            left: "21.8%",
            top: "17.9%",
            width: "56.9%",
            height: "15.3%",
            transform: "rotate(-3deg) skewX(5deg)",
            fontFamily: "var(--font-mono)",
          }}
          className="absolute flex flex-col justify-between px-[2.4cqw] py-[1.4cqw] overflow-hidden pointer-events-none"
        >
          <div className="flex items-center justify-between text-[1.06cqw] tracking-[0.05em] text-[#7AD4E2]">
            <span>{cleanName} / Tokyo index</span>
            <span className="tabular-nums text-[#F3A6BA]">
              {isTyping ? "Typing" : "Ready"}
            </span>
          </div>

          <div
            aria-label={targetTitle}
            className="font-semibold text-[#FAF2F0] leading-[1.1] tracking-tight truncate"
            style={{
              fontSize: "3.15cqw",
            }}
          >
            <span>{shownTitle}</span>
            <span
              aria-hidden="true"
              className={`inline-block align-baseline ml-[0.25cqw] w-[0.46cqw] h-[2.55cqw] bg-[#F3A6BA] ${
                reducedMotion ? "" : "console-caret-blink"
              }`}
            />
          </div>

          <div className="text-[1.15cqw] text-[#C8B8C2] truncate">
            {screenDesc}
          </div>
        </div>

        {/* 11 Interactive Akko World Tour Tokyo PBT Keycaps */}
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
            "group/key absolute cursor-pointer rounded-[1.1cqw] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

          const isDarkCap = key.faceColor === FUJI.faceColor;

          const innerKeycap = (
            <>
              {/* Anchored Key Base / Sidewall inside well */}
              <span
                aria-hidden="true"
                style={{ backgroundColor: key.baseColor }}
                className="absolute inset-0 rounded-[1.1cqw] shadow-[0_0.65cqw_1.1cqw_rgba(10,16,38,0.45)]"
              />

              {/* Sculpted Rising PBT Keycap Face */}
              <span
                key={idleWaveActive ? `wave-${waveTick}` : "static"}
                aria-hidden="true"
                style={{
                  background: `linear-gradient(180deg, ${key.faceHighlight} 0%, ${key.faceColor} 70%, ${key.faceColor} 100%)`,
                  color: key.inkColor,
                  animationDelay: idleWaveActive ? `${idx * 85}ms` : undefined,
                  boxShadow: isDarkCap
                    ? "inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -0.28cqw 0.45cqw rgba(0,0,0,0.35), 0 0.35cqw 0.7cqw rgba(0,0,0,0.48)"
                    : "inset 0 1px 0 rgba(255,255,255,0.72), inset 0 -0.28cqw 0.45cqw rgba(86,20,42,0.14), 0 0.35cqw 0.7cqw rgba(20,33,61,0.26)",
                }}
                className={`console-key-face absolute inset-0 rounded-[1.1cqw] border ${
                  isDarkCap ? "border-white/15" : "border-[#56142A]/15"
                } flex flex-col justify-between p-[0.9cqw] text-left ${
                  idleWaveActive ? "console-key-pop" : ""
                }`}
              >
                {key.isWide ? (
                  <span className="flex items-center justify-between w-full h-full px-[1.1cqw]">
                    <ToriiNoveltyGlyph />
                    <span className="inline-flex items-center gap-[0.8cqw]">
                      <span className="font-mono text-[1.12cqw] font-medium tracking-[0.14em] text-[#FFFDFB]">
                        {key.sublabel}
                      </span>
                      <span className="text-[1.9cqw] font-medium leading-none text-[#F3A6BA]">
                        {key.label}
                      </span>
                    </span>
                  </span>
                ) : (
                  <>
                    <span className="flex items-start justify-between">
                      {key.isSakuraNovelty ? (
                        <SakuraNoveltyGlyph />
                      ) : (
                        <span
                          className={`font-sans font-semibold leading-none tracking-tight ${
                            key.w > 120 ? "text-[2.65cqw]" : "text-[1.9cqw]"
                          }`}
                        >
                          {key.label}
                        </span>
                      )}
                    </span>
                    <span className="font-mono text-[0.7cqw] font-medium tracking-[0.04em] opacity-85 truncate">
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
                aria-label={`${key.sublabel}, jump to contact`}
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
              aria-label={`${key.sublabel}, jump to ${key.screenTitle}`}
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
