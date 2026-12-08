"use client";

import React, { useEffect, useState } from "react";
import { PROFILE } from "@/data/portfolio";
import { prefersReducedMotion } from "@/lib/gsap";

export function Preloader() {
  const [phase, setPhase] = useState<"active" | "fading" | "done">("active");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (
      prefersReducedMotion() ||
      sessionStorage.getItem("najwan-preloader-seen") === "1"
    ) {
      setPhase("done");
      return;
    }

    const start = performance.now();
    const duration = 820;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setProgress(pct);
      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick);
      } else {
        sessionStorage.setItem("najwan-preloader-seen", "1");
        setPhase("fading");
        setTimeout(() => setPhase("done"), 360);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  if (phase === "done") return null;

  const dismiss = () => {
    sessionStorage.setItem("najwan-preloader-seen", "1");
    setPhase("fading");
    setTimeout(() => setPhase("done"), 250);
  };

  return (
    <div
      onClick={dismiss}
      role="status"
      aria-label="Loading portfolio"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0b0d14] text-[#eef0f5] px-6 transition-opacity duration-300 cursor-pointer ${
        phase === "fading" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="w-full max-w-xs space-y-4 text-center">
        <div className="font-mono text-lg font-medium tracking-[0.06em]">
          {PROFILE.brand}
          <span className="cursor-blink text-[#3b82f6]">_</span>
        </div>
        <div className="font-mono text-xs text-[#8b93a7]">
          {PROFILE.roleLine}
        </div>
        <div className="h-[2px] w-full rounded-full bg-[#1a1e28] overflow-hidden">
          <div
            className="h-full bg-[#3b82f6] transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="font-mono text-[11px] text-[#8b93a7]">
          Click to skip
        </div>
      </div>
    </div>
  );
}
