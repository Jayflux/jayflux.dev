"use client";

import React, { useEffect, useRef, useState } from "react";

const ROAD_PATH_D =
  "M 520 -40 C 780 120, 220 260, 520 420 C 820 580, 240 720, 520 880 C 660 960, 440 1020, 500 1060";

export function PointerRing() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
    };
    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-ring hidden md:block"
      style={{
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        opacity: visible ? 0.55 : 0,
      }}
    />
  );
}

export function WindingRoadOverlay() {
  const pathRef = useRef<SVGPathElement>(null);
  const [marker, setMarker] = useState({ x: 520, y: 80 });

  useEffect(() => {
    const updatePosition = () => {
      const doc = document.documentElement;
      const top = doc.scrollTop || document.body.scrollTop;
      const max = doc.scrollHeight - doc.clientHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;

      const path = pathRef.current;
      if (path) {
        const total = path.getTotalLength();
        const pt = path.getPointAtLength(
          total * (0.08 + progress * 0.84)
        );
        setMarker({ x: pt.x, y: pt.y });
      }
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, { passive: true });
    window.addEventListener("resize", updatePosition, { passive: true });
    return () => {
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("resize", updatePosition);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-35 dark:opacity-45"
    >
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        <defs>
          <radialGradient id="roadPulseGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
            <stop offset="50%" stopColor="currentColor" stopOpacity="0.35" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>

        <path
          d={ROAD_PATH_D}
          fill="none"
          stroke="var(--border)"
          strokeWidth="22"
          strokeLinecap="round"
          opacity="0.22"
        />
        <path
          d={ROAD_PATH_D}
          fill="none"
          stroke="var(--background)"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          ref={pathRef}
          d={ROAD_PATH_D}
          fill="none"
          stroke="var(--muted-foreground)"
          strokeWidth="1.5"
          strokeDasharray="10 12"
          opacity="0.45"
        />

        <circle
          cx={marker.x}
          cy={marker.y}
          r="16"
          fill="url(#roadPulseGlow)"
          className="text-foreground road-marker"
        />
        <circle
          cx={marker.x}
          cy={marker.y}
          r="4"
          className="fill-foreground road-marker"
        />
      </svg>
    </div>
  );
}
