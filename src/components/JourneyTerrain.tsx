"use client";

import React, { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { JOURNEY_MILESTONES, type MilestonePin } from "@/data/portfolio";
import { useTheme } from "./ThemeProvider";

function terrainHeight(nx: number, nz: number): number {
  const ridge1 = Math.exp(-Math.pow((nx - 0.48) * 2.2, 2)) * 0.65;
  const ridge2 =
    Math.sin(nx * 6.5 + 0.6) * Math.cos(nz * 5.0) * 0.16 +
    Math.sin(nx * 12 + nz * 9) * 0.05;
  const slope = (1 - nz) * 0.35;
  return ridge1 + ridge2 + slope;
}

export function JourneyTerrain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const [selected, setSelected] = useState<MilestonePin>(
    JOURNEY_MILESTONES[JOURNEY_MILESTONES.length - 1]
  );
  const [yaw, setYaw] = useState(0);
  const dragRef = useRef<{ active: boolean; startX: number; baseYaw: number }>({
    active: false,
    startX: 0,
    baseYaw: 0,
  });
  const screenPinsRef = useRef<
    Array<{ pin: MilestonePin; sx: number; sy: number }>
  >([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);

    const isDark = resolvedTheme === "dark";
    const gridStroke = isDark
      ? "rgba(125, 211, 255, 0.14)"
      : "rgba(0, 87, 255, 0.13)";
    const roadStroke = isDark
      ? "rgba(241, 247, 255, 0.78)"
      : "rgba(0, 62, 191, 0.78)";

    const project = (nx: number, nz: number, extraY = 0) => {
      const cx = nx - 0.5;
      const cz = nz - 0.5;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const rx = cx * cosY - cz * sinY;
      const rz = cx * sinY + cz * cosY;

      const y = terrainHeight(nx, nz) + extraY;
      const depth = 1.65 + rz * 1.15;
      const fov = Math.min(w * 1.05, 820);
      const sx = w * 0.5 + (rx * fov) / depth;
      const sy = h * 0.63 - ((y - 0.35) * fov * 0.42) / depth + (rz * h * 0.38) / depth;
      return { sx, sy, depth };
    };

    const cols = 34;
    const rows = 26;

    // Wireframe grid
    ctx.strokeStyle = gridStroke;
    ctx.lineWidth = 1;

    for (let r = 0; r <= rows; r++) {
      const nz = r / rows;
      ctx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const nx = c / cols;
        const p = project(nx, nz);
        if (c === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();
    }

    for (let c = 0; c <= cols; c++) {
      const nx = c / cols;
      ctx.beginPath();
      for (let r = 0; r <= rows; r++) {
        const nz = r / rows;
        const p = project(nx, nz);
        if (r === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();
    }

    // Winding road along milestones
    ctx.beginPath();
    JOURNEY_MILESTONES.forEach((m, idx) => {
      const p = project(m.x, m.z, 0.015);
      if (idx === 0) {
        ctx.moveTo(p.sx, p.sy);
      } else {
        const prev = project(
          JOURNEY_MILESTONES[idx - 1].x,
          JOURNEY_MILESTONES[idx - 1].z,
          0.015
        );
        const mx = (prev.sx + p.sx) / 2 + (idx % 2 === 0 ? 18 : -18);
        const my = (prev.sy + p.sy) / 2;
        ctx.quadraticCurveTo(mx, my, p.sx, p.sy);
      }
    });
    ctx.strokeStyle = roadStroke;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.stroke();

    // Pins
    const screenPins: Array<{ pin: MilestonePin; sx: number; sy: number }> = [];
    JOURNEY_MILESTONES.forEach((pin) => {
      const base = project(pin.x, pin.z, 0.015);
      const head = project(pin.x, pin.z, 0.19);
      const isSelected = selected.id === pin.id;

      // Stem
      ctx.beginPath();
      ctx.moveTo(base.sx, base.sy);
      ctx.lineTo(head.sx, head.sy);
      ctx.strokeStyle = pin.color;
      ctx.lineWidth = isSelected ? 2.5 : 1.75;
      ctx.stroke();

      // Anchor dot
      ctx.beginPath();
      ctx.arc(base.sx, base.sy, isSelected ? 4 : 2.5, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? "#ffffff" : "#111111";
      ctx.fill();

      // Glow & Head circle
      if (isSelected) {
        ctx.beginPath();
        ctx.arc(head.sx, head.sy, 11, 0, Math.PI * 2);
        ctx.fillStyle = `${pin.color}33`;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(head.sx, head.sy, isSelected ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = pin.color;
      ctx.fill();

      screenPins.push({ pin, sx: head.sx, sy: head.sy });
    });

    screenPinsRef.current = screenPins;
  }, [resolvedTheme, yaw, selected]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    let closest: MilestonePin | null = null;
    let bestDist = 36;
    for (const sp of screenPinsRef.current) {
      const d = Math.hypot(sp.sx - x, sp.sy - y);
      if (d < bestDist) {
        bestDist = d;
        closest = sp.pin;
      }
    }
    if (closest) setSelected(closest);
  };

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="relative h-[380px] sm:h-[440px]">
        <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <MapPin className="w-4 h-4" strokeWidth={1.5} />
          <span>{JOURNEY_MILESTONES.length} milestones charted</span>
        </div>

        <div className="absolute top-4 right-4 z-10 text-xs font-mono text-muted-foreground hidden sm:block">
          Drag to orbit · click pin
        </div>

        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          onPointerDown={(e) => {
            dragRef.current = {
              active: true,
              startX: e.clientX,
              baseYaw: yaw,
            };
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.active) return;
            const dx = e.clientX - dragRef.current.startX;
            setYaw(
              Math.max(-0.55, Math.min(0.55, dragRef.current.baseYaw + dx * 0.004))
            );
          }}
          onPointerUp={() => {
            dragRef.current.active = false;
          }}
          onPointerLeave={() => {
            dragRef.current.active = false;
          }}
          className="w-full h-full cursor-grab active:cursor-grabbing"
        />

        {/* Selected milestone floating detail bar */}
        <div className="absolute bottom-4 inset-x-4 sm:left-4 sm:right-auto sm:max-w-md z-10 rounded-lg border border-border bg-background/95 px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: selected.color }}
            />
            <span>{selected.date}</span>
          </div>
          <div className="mt-1 font-semibold text-sm sm:text-base text-foreground">
            {selected.title}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
            {selected.subtitle}
          </p>
        </div>
      </div>

      {/* Milestone selector chips */}
      <div className="border-t border-border px-4 py-3 flex flex-wrap gap-2 bg-background/50">
        {JOURNEY_MILESTONES.map((m) => {
          const isActive = m.id === selected.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelected(m)}
              className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-xs font-mono transition-colors cursor-pointer border ${
                isActive
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:text-foreground"
              }`}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: m.color }}
              />
              <span>{m.date}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
