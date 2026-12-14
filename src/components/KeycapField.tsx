"use client";

import React, { useEffect, useRef } from "react";
import { CONSOLE_KEY_EVENT, CONSOLE_KEYS } from "./PortfolioConsole";

/*
 * Drifting keycaps behind the hero. Each cap borrows a colourway and legend from the
 * console's own keys, so the background reads as spare switches floating off the board.
 *
 * - The cursor presses caps it passes over (face sinks flush into its base).
 * - A click or tap sends a ripple that pops caps outward from that point.
 * - Hovering a console key pops every background cap wearing the same colourway.
 * - Caps fade towards the centre so the headline and console stay the focus.
 */

interface Colourway {
  face: string;
  highlight: string;
  base: string;
  ink: string;
}

interface Cap {
  x: number;
  y: number;
  z: number; // depth, 0.45 (far) .. 1 (near)
  size: number;
  wide: boolean;
  colour: number;
  label: string;
  rot: number;
  rotSpeed: number;
  sway: number;
  lift: number; // 1 = resting height, 0 = pressed flush, >1 = popped
  liftV: number;
  popAt: number;
  popForce: number;
}

const COLOURWAYS: Colourway[] = Array.from(
  new Map(
    CONSOLE_KEYS.map((k) => [
      k.faceColor,
      { face: k.faceColor, highlight: k.faceHighlight, base: k.baseColor, ink: k.inkColor },
    ])
  ).values()
);

// Legends the console keys actually wear, keyed by colourway, plus a few dev glyphs.
const LEGENDS_BY_COLOUR = COLOURWAYS.map((c) =>
  CONSOLE_KEYS.filter((k) => k.faceColor === c.face).map((k) => k.label)
);
const EXTRA_LEGENDS = ["⌘", "⇧", "⌥", "esc", "tab", "fn", "{ }", "</>", "$_"];

const PRESS_RADIUS = 110;
const RIPPLE_RADIUS = 520;
const RIPPLE_SPEED = 0.9; // ms of delay per px from the ripple origin

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function makeCap(w: number, h: number, y?: number): Cap {
  const z = rand(0.45, 1);
  const colour = Math.floor(Math.random() * COLOURWAYS.length);
  const wide = Math.random() < 0.08;
  const useExtra = Math.random() < 0.35;
  const own = LEGENDS_BY_COLOUR[colour];
  const label = wide
    ? "↵"
    : useExtra || own.length === 0
    ? EXTRA_LEGENDS[Math.floor(Math.random() * EXTRA_LEGENDS.length)]
    : own[Math.floor(Math.random() * own.length)];
  return {
    x: rand(0, w),
    y: y ?? rand(0, h),
    z,
    size: rand(34, 52) * z,
    wide,
    colour,
    label,
    rot: rand(-0.5, 0.5),
    rotSpeed: rand(-0.12, 0.12),
    sway: rand(0, Math.PI * 2),
    lift: 1,
    liftV: 0,
    popAt: 0,
    popForce: 0,
  };
}

function drawCap(ctx: CanvasRenderingContext2D, c: Cap, alpha: number) {
  const pal = COLOURWAYS[c.colour];
  const s = c.size;
  const w = c.wide ? s * 2.3 : s;
  const h = s * 0.92;
  const r = s * 0.17;
  const rest = h * 0.15;
  const lift = rest * Math.max(-0.1, c.lift);

  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(c.rot);
  ctx.globalAlpha = alpha;

  // Contact shadow, grows a little as the face rises
  ctx.fillStyle = `rgba(0,0,0,${0.32 + 0.12 * Math.min(1.6, c.lift)})`;
  ctx.beginPath();
  ctx.roundRect(-w / 2 + s * 0.05, -h / 2 + s * 0.12, w, h, r);
  ctx.fill();

  // Base / sidewall
  ctx.fillStyle = pal.base;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, r);
  ctx.fill();

  // Sculpted face, raised by `lift`
  const inset = s * 0.06;
  const fx = -w / 2 + inset;
  const fy = -h / 2 + inset * 0.5 - lift;
  const fw = w - inset * 2;
  const fh = h - inset * 1.6;
  const g = ctx.createLinearGradient(0, fy, 0, fy + fh);
  g.addColorStop(0, pal.highlight);
  g.addColorStop(0.68, pal.face);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, r * 0.85);
  ctx.fill();

  // Top-edge sheen
  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(fx + r, fy + 0.75);
  ctx.lineTo(fx + fw - r, fy + 0.75);
  ctx.stroke();

  // Legend
  ctx.fillStyle = pal.ink;
  const short = c.label.length <= 1;
  ctx.font = `700 ${Math.round(s * (short ? 0.36 : 0.24))}px Inter, ui-sans-serif, system-ui, sans-serif`;
  ctx.textBaseline = "top";
  if (c.wide) {
    ctx.textAlign = "right";
    ctx.fillText(c.label, fx + fw - fw * 0.08, fy + fh * 0.16);
  } else {
    ctx.textAlign = "left";
    ctx.fillText(c.label, fx + fw * 0.15, fy + fh * 0.13);
  }

  ctx.restore();
}

export function KeycapField() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let caps: Cap[] = [];
    let W = 0;
    let H = 0;
    let raf = 0;
    let last = 0;
    let visible = true;
    const pointer = { x: 0, y: 0, active: false };

    const populate = () => {
      const count = Math.round(Math.min(64, Math.max(16, (W * H) / 24000)));
      caps = Array.from({ length: count }, () => makeCap(W, H)).sort((a, b) => a.z - b.z);
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const changed = Math.abs(rect.width - W) > 40 || Math.abs(rect.height - H) > 40;
      W = rect.width;
      H = rect.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (changed || caps.length === 0) populate();
      draw();
    };

    // Calm zone: caps are faint behind the headline, intro and CTAs at the top centre.
    // (The console artwork below is opaque, so it hides caps on its own.)
    const alphaFor = (c: Cap) => {
      const tx = (c.x - W / 2) / Math.min(W * 0.45, 470);
      const ty = (c.y - 260) / 240;
      const edge = 0.1 + 0.9 * smoothstep(0.8, 1.3, Math.hypot(tx, ty));
      const vfade = smoothstep(-40, 90, c.y) * smoothstep(H + 40, H - 120, c.y);
      return 0.62 * (0.35 + 0.65 * c.z) * edge * vfade;
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const c of caps) {
        const a = alphaFor(c);
        if (a > 0.01) drawCap(ctx, c, a);
      }
    };

    const step = (now: number) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;

      for (const c of caps) {
        // Drift upward with a slow sway; nearer caps move faster
        c.sway += dt * 0.5;
        c.y -= dt * 14 * c.z;
        c.x += Math.sin(c.sway) * dt * 6 * c.z;
        c.rot += c.rotSpeed * dt;

        let target = 1;
        if (pointer.active) {
          const dx = c.x - pointer.x;
          const dy = c.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < PRESS_RADIUS) {
            const k = 1 - d / PRESS_RADIUS;
            target = 1 - k;
            // nudge aside, gently
            c.x += (dx / (d || 1)) * k * dt * 50;
            c.y += (dy / (d || 1)) * k * dt * 50;
          }
        }

        if (c.popAt && now >= c.popAt) {
          c.liftV += c.popForce;
          c.popAt = 0;
        }

        // Bouncy spring, like the console keys' overshoot
        c.liftV += (220 * (target - c.lift) - 13 * c.liftV) * dt;
        c.lift = Math.min(3, c.lift + c.liftV * dt);

        if (c.y < -80) {
          Object.assign(c, makeCap(W, H, H + 60), { z: c.z, size: c.size });
        }
      }

      draw();
      raf = requestAnimationFrame(step);
    };

    const start = () => {
      if (reduced || raf || !visible) return;
      last = 0;
      raf = requestAnimationFrame(step);
    };

    const ripple = (x: number, y: number, force: number) => {
      const now = performance.now();
      for (const c of caps) {
        const d = Math.hypot(c.x - x, c.y - y);
        if (d > RIPPLE_RADIUS) continue;
        c.popAt = now + d * RIPPLE_SPEED;
        c.popForce = force * (1 - (d / RIPPLE_RADIUS) * 0.6);
      }
    };

    const local = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      return { x, y, inside: x >= 0 && y >= 0 && x <= rect.width && y <= rect.height };
    };

    const onMove = (e: PointerEvent) => {
      const p = local(e);
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.active = p.inside && e.pointerType !== "touch";
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
      if (p.inside) ripple(p.x, p.y, 9);
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const onConsoleKey = (e: Event) => {
      const face = (e as CustomEvent<{ faceColor: string }>).detail?.faceColor;
      const colour = COLOURWAYS.findIndex((c) => c.face === face);
      if (colour < 0) return;
      // Every cap in that colourway pops, rippling outward from the console (mid-hero)
      const now = performance.now();
      for (const c of caps) {
        if (c.colour !== colour) continue;
        const d = Math.hypot(c.x - W / 2, c.y - H * 0.62);
        c.popAt = now + d * RIPPLE_SPEED * 0.6;
        c.popForce = 10;
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        visible = false;
      } else {
        visible = true;
        start();
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && document.visibilityState === "visible";
      start();
    });
    io.observe(wrap);
    resize();

    if (!reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("blur", onLeave);
      window.addEventListener(CONSOLE_KEY_EVENT, onConsoleKey);
      document.addEventListener("visibilitychange", onVisibility);
      start();
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener(CONSOLE_KEY_EVENT, onConsoleKey);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
