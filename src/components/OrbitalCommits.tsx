"use client";

import React, { useMemo, useRef, useState } from "react";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// Deterministic activity intensity pattern aligned to 2023–2026 academic + engineering cadence
function getIntensity(ring: number, spoke: number): number {
  const seed = (ring * 31 + spoke * 17 + 7) % 10;
  if (seed >= 8) return 4;
  if (seed >= 6) return 3;
  if (seed >= 4) return 2;
  if (seed >= 2) return 1;
  return 0;
}

export function OrbitalCommits({
  centerNumber = "24+",
  centerLabel = "APIS SHIPPED",
  monthlyRings = null,
}: {
  centerNumber?: string;
  centerLabel?: string;
  monthlyRings?: number[][] | null;
}) {
  const [rotZ, setRotZ] = useState(-6);
  const [rotX, setRotX] = useState(55);
  const dragRef = useRef<{
    active: boolean;
    x: number;
    y: number;
    rz: number;
    rx: number;
  }>({
    active: false,
    x: 0,
    y: 0,
    rz: -6,
    rx: 55,
  });

  const rings = [70, 96, 122, 148, 174];
  const spokesCount = 24;

  const { nodes, ringPaths } = useMemo(() => {
    const list: Array<{
      x: number;
      y: number;
      level: number;
      key: string;
    }> = [];
    const paths: string[] = [];

    rings.forEach((r, rIdx) => {
      const pts: string[] = [];
      for (let s = 0; s < spokesCount; s++) {
        const angle = (s / spokesCount) * Math.PI * 2 - Math.PI / 2;
        const liveVal = monthlyRings?.[rIdx]?.[s];
        const level =
          typeof liveVal === "number" ? liveVal : getIntensity(rIdx, s);
        const wobble = level >= 3 ? (s % 2 === 0 ? 4 : -4) : 0;
        const px = 220 + Math.cos(angle) * (r + wobble);
        const py = 220 + Math.sin(angle) * (r + wobble);
        list.push({
          x: px,
          y: py,
          level,
          key: `${rIdx}-${s}`,
        });
        pts.push(`${s === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`);
      }
      paths.push(pts.join(" ") + " Z");
    });

    return { nodes: list, ringPaths: paths };
  }, [monthlyRings]);

  return (
    <div className="flex flex-col items-center">
      <div
        onPointerDown={(e) => {
          dragRef.current = {
            active: true,
            x: e.clientX,
            y: e.clientY,
            rz: rotZ,
            rx: rotX,
          };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.x;
          const dy = e.clientY - dragRef.current.y;
          setRotZ(dragRef.current.rz + dx * 0.35);
          setRotX(Math.max(20, Math.min(72, dragRef.current.rx - dy * 0.25)));
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerLeave={() => {
          dragRef.current.active = false;
        }}
        className="relative w-full max-w-[480px] aspect-square flex items-center justify-center cursor-grab active:cursor-grabbing select-none overflow-hidden"
      >
        <div
          className="w-full h-full transition-transform duration-75"
          style={{
            transform: `perspective(1000px) rotateX(${rotX}deg) rotate(${rotZ}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          <svg viewBox="0 0 440 440" className="w-full h-full overflow-visible">
            <defs>
              <filter id="greenGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {MONTHS.map((m, idx) => {
              const angle = (idx / 12) * Math.PI * 2 - Math.PI / 2;
              const x1 = 220 + Math.cos(angle) * 58;
              const y1 = 220 + Math.sin(angle) * 58;
              const x2 = 220 + Math.cos(angle) * 195;
              const y2 = 220 + Math.sin(angle) * 195;
              const lx = 220 + Math.cos(angle) * 210;
              const ly = 220 + Math.sin(angle) * 210;
              return (
                <g key={m}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="currentColor"
                    className="text-border"
                    strokeWidth="0.8"
                    opacity="0.6"
                  />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-muted-foreground font-mono text-[10px]"
                  >
                    {m}
                  </text>
                </g>
              );
            })}

            {ringPaths.map((d, idx) => (
              <path
                key={idx}
                d={d}
                fill="none"
                stroke="#22c55e"
                strokeWidth="1"
                opacity={0.22 + idx * 0.04}
              />
            ))}

            {nodes.map((node) => {
              const fills = [
                "rgba(115, 115, 115, 0.25)",
                "rgba(34, 197, 94, 0.35)",
                "rgba(34, 197, 94, 0.58)",
                "rgba(34, 197, 94, 0.85)",
                "#4ade80",
              ];
              const radii = [1.8, 2.2, 2.8, 3.6, 4.6];
              return (
                <circle
                  key={node.key}
                  cx={node.x}
                  cy={node.y}
                  r={radii[node.level]}
                  fill={fills[node.level]}
                  filter={node.level >= 3 ? "url(#greenGlow)" : undefined}
                />
              );
            })}
          </svg>
        </div>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-3xl sm:text-4xl font-medium font-mono tabular-nums tracking-tight text-foreground">
            {centerNumber}
          </div>
          <div className="text-xs font-mono text-muted-foreground mt-0.5">
            {centerLabel}
          </div>
        </div>
      </div>

      <div className="mt-2 inline-flex items-center gap-2 text-xs font-mono text-muted-foreground">
        <span>Less</span>
        <span className="w-2.5 h-2.5 rounded-full bg-muted" />
        <span className="w-2.5 h-2.5 rounded-full bg-green-500/35" />
        <span className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
        <span className="w-2.5 h-2.5 rounded-full bg-green-500/85" />
        <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
        <span>More</span>
      </div>
    </div>
  );
}
