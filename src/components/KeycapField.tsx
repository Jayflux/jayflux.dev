"use client";

import React, { useEffect, useRef } from "react";
import { CONSOLE_KEY_EVENT, CONSOLE_KEYS } from "./PortfolioConsole";
import { useTheme } from "./ThemeProvider";

/*
 * Drifting Akko World Tour Tokyo PBT keycaps and delicate sakura petals behind the hero.
 * Each cap borrows a colourway and legend from the console's own keys, so the field
 * reads as spare Tokyo switches floating gently off the board.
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
  z: number;
  size: number;
  wide: boolean;
  isPetal: boolean;
  colour: number;
  label: string;
  rot: number;
  rotSpeed: number;
  sway: number;
  lift: number;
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

const LEGENDS_BY_COLOUR = COLOURWAYS.map((c) =>
  CONSOLE_KEYS.filter((k) => k.faceColor === c.face).map((k) => k.label)
);
const EXTRA_LEGENDS = ["⌘", "⇧", "⌥", "esc", "tab", "fn", "{ }", "</>", "$_"];

const PRESS_RADIUS = 110;
const RIPPLE_RADIUS = 520;
const RIPPLE_SPEED = 0.9;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function makeCap(w: number, h: number, y?: number): Cap {
  const z = rand(0.45, 1);
  const isPetal = Math.random() < 0.28;
  const colour = Math.floor(Math.random() * COLOURWAYS.length);
  const wide = !isPetal && Math.random() < 0.08;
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
    size: isPetal ? rand(11, 18) * z : rand(32, 48) * z,
    wide,
    isPetal,
    colour,
    label,
    rot: rand(-0.6, 0.6),
    rotSpeed: isPetal ? rand(-0.5, 0.5) : rand(-0.11, 0.11),
    sway: rand(0, Math.PI * 2),
    lift: 1,
    liftV: 0,
    popAt: 0,
    popForce: 0,
  };
}

function drawPetal(
  ctx: CanvasRenderingContext2D,
  c: Cap,
  alpha: number,
  isDark: boolean
) {
  const s = c.size;
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(c.rot);
  ctx.globalAlpha = alpha * (isDark ? 0.72 : 0.8);

  const grad = ctx.createLinearGradient(-s * 0.5, -s * 0.4, s * 0.5, s * 0.4);
  if (isDark) {
    grad.addColorStop(0, "#FBE1E8");
    grad.addColorStop(1, "#E88EA5");
  } else {
    grad.addColorStop(0, "#F7C4D1");
    grad.addColorStop(1, "#DC7C96");
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.55);
  ctx.bezierCurveTo(s * 0.55, -s * 0.35, s * 0.55, s * 0.38, 0, s * 0.55);
  ctx.bezierCurveTo(-s * 0.55, s * 0.38, -s * 0.55, -s * 0.35, 0, -s * 0.55);
  ctx.fill();
  ctx.restore();
}

function drawCap(
  ctx: CanvasRenderingContext2D,
  c: Cap,
  alpha: number,
  isDark: boolean
) {
  if (c.isPetal) {
    drawPetal(ctx, c, alpha, isDark);
    return;
  }

  const pal = COLOURWAYS[c.colour];
  const s = c.size;
  const w = c.wide ? s * 2.25 : s;
  const h = s * 0.92;
  const r = s * 0.17;
  const rest = h * 0.15;
  const lift = rest * Math.max(-0.1, c.lift);

  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(c.rot);
  ctx.globalAlpha = alpha;

  // Grounded contact shadow tuned per theme
  ctx.fillStyle = isDark
    ? `rgba(4,8,20,${0.34 + 0.12 * Math.min(1.6, c.lift)})`
    : `rgba(86,20,42,${0.12 + 0.06 * Math.min(1.6, c.lift)})`;
  ctx.beginPath();
  ctx.roundRect(-w / 2 + s * 0.05, -h / 2 + s * 0.12, w, h, r);
  ctx.fill();

  // Base / sidewall
  ctx.fillStyle = pal.base;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, r);
  ctx.fill();

  // Sculpted PBT face, raised by lift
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
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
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
  const { resolvedTheme } = useTheme();
  const isDarkRef = useRef(resolvedTheme === "dark");
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    isDarkRef.current = resolvedTheme === "dark";
  }, [resolvedTheme]);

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
      const count = Math.round(Math.min(46, Math.max(14, (W * H) / 30000)));
      caps = Array.from({ length: count }, () => makeCap(W, H)).sort(
        (a, b) => a.z - b.z
      );
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const changed =
        Math.abs(rect.width - W) > 40 || Math.abs(rect.height - H) > 40;
      W = rect.width;
      H = rect.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (changed || caps.length === 0) populate();
      draw();
    };

    // Keep the center headline and console serene; caps and petals frame the outer flanks
    const alphaFor = (c: Cap) => {
      const tx = (c.x - W / 2) / Math.min(W * 0.44, 520);
      const ty = (c.y - 280) / 260;
      const edge = 0.06 + 0.94 * smoothstep(0.85, 1.35, Math.hypot(tx, ty));
      const vfade = smoothstep(-40, 100, c.y) * smoothstep(H + 20, H - 180, c.y);
      return 0.58 * (0.35 + 0.65 * c.z) * edge * vfade;
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const isDark = isDarkRef.current;
      for (const c of caps) {
        const a = alphaFor(c);
        if (a > 0.01) drawCap(ctx, c, a, isDark);
      }
    };

    const step = (now: number) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;

      for (const c of caps) {
        c.sway += dt * (c.isPetal ? 1.05 : 0.48);
        if (c.isPetal) {
          // Petals drift gently downward and sideways in the Tokyo breeze
          c.y += dt * 18 * c.z;
          c.x += Math.sin(c.sway) * dt * 16 * c.z;
        } else {
          c.y -= dt * 12 * c.z;
          c.x += Math.sin(c.sway) * dt * 5.5 * c.z;
        }
        c.rot += c.rotSpeed * dt;

        let target = 1;
        if (pointer.active) {
          const dx = c.x - pointer.x;
          const dy = c.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < PRESS_RADIUS) {
            const k = 1 - d / PRESS_RADIUS;
            target = 1 - k;
            c.x += (dx / (d || 1)) * k * dt * 46;
            c.y += (dy / (d || 1)) * k * dt * 46;
          }
        }

        if (c.popAt && now >= c.popAt) {
          c.liftV += c.popForce;
          c.popAt = 0;
        }

        c.liftV += (220 * (target - c.lift) - 13 * c.liftV) * dt;
        c.lift = Math.min(3, c.lift + c.liftV * dt);

        if (!c.isPetal && c.y < -80) {
          Object.assign(c, makeCap(W, H, H + 60), {
            z: c.z,
            size: c.size,
            isPetal: false,
          });
        } else if (c.isPetal && c.y > H + 40) {
          Object.assign(c, makeCap(W, H, -30), {
            z: c.z,
            size: c.size,
            isPetal: true,
          });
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
        if (c.isPetal) continue;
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
      return {
        x,
        y,
        inside: x >= 0 && y >= 0 && x <= rect.width && y <= rect.height,
      };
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
      const now = performance.now();
      for (const c of caps) {
        if (c.isPetal || c.colour !== colour) continue;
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
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
