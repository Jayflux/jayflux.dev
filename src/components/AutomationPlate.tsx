"use client";

import React, { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";

/*
 * Painted Tokyo automation viaduct plate (Plate 04) drawn in the shared gouache
 * palette of Plates 01-03 (Fuji indigo, sakura pink, Asagi teal, porcelain ivory,
 * torii vermilion). Courier pulses travel along a curved elevated rail on rhythmic
 * cron cycles, lighting signal beacons sequentially as they reach the horizon tower.
 */

interface Point {
  x: number;
  y: number;
}

function cubicBezier(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

export function AutomationPlate() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const reduced = prefersReducedMotion();
    const W = 620;
    const H = 342;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Deterministic starfield matching Plates 01-03 nocturnal Fuji sky
    const stars: Array<[number, number, number, number]> = [];
    let seed = 4207;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 68; i++) {
      stars.push([
        nextRand() * W,
        Math.pow(nextRand(), 1.5) * 145,
        0.55 + nextRand() * 1.1,
        0.25 + nextRand() * 0.65,
      ]);
    }

    // Elevated viaduct spline from lower-left foreground to horizon dispatch tower
    const P0 = { x: -30, y: 318 };
    const P1 = { x: 170, y: 245 };
    const P2 = { x: 290, y: 192 };
    const P3 = { x: 468, y: 162 };

    const SAMPLES = 90;
    const railPts: Point[] = Array.from({ length: SAMPLES + 1 }, (_, i) =>
      cubicBezier(P0, P1, P2, P3, i / SAMPLES)
    );

    const drawCloudBand = (
      yBase: number,
      amp: number,
      freq: number,
      phase: number,
      fill: string,
      crest: string
    ) => {
      ctx.beginPath();
      ctx.moveTo(-20, H + 10);
      for (let x = -20; x <= W + 20; x += 18) {
        const wave =
          Math.sin(x * freq + phase) * amp +
          Math.cos(x * freq * 1.9 - phase * 0.6) * (amp * 0.42);
        ctx.lineTo(x, yBase + wave);
      }
      ctx.lineTo(W + 20, H + 10);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();

      // Delicate gouache lit crest edge
      ctx.beginPath();
      for (let x = -20; x <= W + 20; x += 18) {
        const wave =
          Math.sin(x * freq + phase) * amp +
          Math.cos(x * freq * 1.9 - phase * 0.6) * (amp * 0.42);
        if (x === -20) ctx.moveTo(x, yBase + wave);
        else ctx.lineTo(x, yBase + wave);
      }
      ctx.strokeStyle = crest;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    };

    const drawFrame = (timeSec: number) => {
      const safeTime = Math.max(0, timeSec);
      const cycle = (safeTime % 9) / 9; // 9s calm cron rhythm

      // 1. Stippled Fuji-indigo twilight sky with subtle dawn blush horizon
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.68);
      sky.addColorStop(0, "#091126");
      sky.addColorStop(0.48, "#121E3E");
      sky.addColorStop(0.82, "#24315B");
      sky.addColorStop(1, "#553E5C");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Soft sakura dawn glow behind the dispatch tower
      const glow = ctx.createRadialGradient(468, 162, 6, 468, 162, 160);
      glow.addColorStop(0, "rgba(243, 166, 186, 0.36)");
      glow.addColorStop(0.5, "rgba(243, 166, 186, 0.10)");
      glow.addColorStop(1, "rgba(11, 19, 43, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // Subtle architectural cron rings radiating behind the horizon tower
      ctx.save();
      for (let r = 1; r <= 3; r++) {
        ctx.beginPath();
        ctx.arc(468, 152, 34 * r + ((cycle * 16) % 16), Math.PI * 1.05, Math.PI * 1.95);
        ctx.strokeStyle = `rgba(114, 206, 219, ${0.22 - r * 0.055})`;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 5]);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Stars with calm subtle flicker
      for (const [sx, sy, sr, sa] of stars) {
        const tw = reduced ? 1 : 0.72 + 0.28 * Math.sin(timeSec * 1.4 + sx);
        ctx.fillStyle = `rgba(247, 241, 238, ${sa * tw})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Distant snow-capped Mount Fuji silhouette
      ctx.beginPath();
      ctx.moveTo(118, 208);
      ctx.quadraticCurveTo(192, 170, 236, 128);
      ctx.lineTo(256, 128);
      ctx.quadraticCurveTo(302, 170, 382, 208);
      ctx.closePath();
      ctx.fillStyle = "#192A52";
      ctx.fill();

      // Snow cap
      ctx.beginPath();
      ctx.moveTo(236, 128);
      ctx.lineTo(256, 128);
      ctx.lineTo(276, 150);
      ctx.lineTo(260, 145);
      ctx.lineTo(247, 154);
      ctx.lineTo(234, 144);
      ctx.lineTo(219, 150);
      ctx.closePath();
      ctx.fillStyle = "rgba(247, 241, 238, 0.86)";
      ctx.fill();

      // 4. Horizon Japanese dispatch beacon tower (lights up on courier arrival)
      const arrivalPulse = Math.max(0, 1 - Math.abs(cycle - 0.88) / 0.14);
      ctx.save();
      ctx.translate(468, 166);
      // Pagoda-inspired radio tower silhouette
      ctx.fillStyle = "#0F1A36";
      ctx.fillRect(-13, -44, 26, 48);
      ctx.fillRect(-19, -24, 38, 5);
      ctx.fillRect(-16, -42, 32, 4);
      ctx.beginPath();
      ctx.moveTo(-18, -42);
      ctx.lineTo(0, -64);
      ctx.lineTo(18, -42);
      ctx.closePath();
      ctx.fill();
      // Spire
      ctx.strokeStyle = "#F7F1EE";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -64);
      ctx.lineTo(0, -78);
      ctx.stroke();

      // Beacon lantern crown
      const beaconAlpha = 0.55 + 0.45 * arrivalPulse;
      ctx.fillStyle = `rgba(242, 112, 94, ${beaconAlpha})`;
      ctx.beginPath();
      ctx.arc(0, -78, 3.2 + arrivalPulse * 1.4, 0, Math.PI * 2);
      ctx.fill();
      // Illuminated tower windows
      ctx.fillStyle = `rgba(250, 242, 240, ${0.42 + 0.45 * arrivalPulse})`;
      ctx.fillRect(-6, -34, 12, 5);
      ctx.fillRect(-7, -14, 14, 4);
      ctx.restore();

      // 5. Far cloud sea behind viaduct
      const drift = reduced ? 0 : timeSec * 0.22;
      drawCloudBand(196, 9, 0.014, drift, "#18254A", "rgba(243, 166, 186, 0.34)");
      drawCloudBand(226, 12, 0.012, -drift * 0.8 + 1.4, "#131F40", "rgba(114, 206, 219, 0.24)");

      // 6. Elevated Tokyo viaduct piers & deck
      for (let i = 10; i < SAMPLES - 6; i += 10) {
        const pt = railPts[i];
        const depth = 1 - i / SAMPLES;
        const pierW = 2.2 + depth * 5.2;
        ctx.fillStyle = "#0C152E";
        ctx.fillRect(pt.x - pierW / 2, pt.y + 4, pierW, H - pt.y);
        ctx.fillStyle = "rgba(243, 166, 186, 0.16)";
        ctx.fillRect(pt.x - pierW / 2, pt.y + 4, 1, H - pt.y);
      }

      // Deck shadow body
      ctx.beginPath();
      railPts.forEach((pt, i) => {
        const depth = 1 - i / SAMPLES;
        const yOff = 2.5 + depth * 8;
        if (i === 0) ctx.moveTo(pt.x, pt.y + yOff);
        else ctx.lineTo(pt.x, pt.y + yOff);
      });
      for (let i = SAMPLES; i >= 0; i--) {
        const pt = railPts[i];
        ctx.lineTo(pt.x, pt.y - 1);
      }
      ctx.closePath();
      ctx.fillStyle = "#111B38";
      ctx.fill();

      // Dual illuminated guide rails (sakura + Asagi teal)
      ctx.beginPath();
      railPts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.strokeStyle = "rgba(243, 166, 186, 0.72)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      railPts.forEach((pt, i) => {
        const depth = 1 - i / SAMPLES;
        const dy = 2 + depth * 3.5;
        if (i === 0) ctx.moveTo(pt.x, pt.y + dy);
        else ctx.lineTo(pt.x, pt.y + dy);
      });
      ctx.strokeStyle = "rgba(114, 206, 219, 0.52)";
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // 7. Sequential vermilion signal lamps along the viaduct
      const courierT = reduced ? 0.56 : cycle;
      for (let i = 12; i < SAMPLES - 4; i += 12) {
        const t = i / SAMPLES;
        const pt = railPts[i];
        const depth = 1 - t;
        const postH = 7 + depth * 9;
        const nearCourier = Math.max(0, 1 - Math.abs(courierT - t) / 0.14);

        ctx.strokeStyle = "rgba(247, 241, 238, 0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x, pt.y - postH);
        ctx.stroke();

        ctx.fillStyle =
          nearCourier > 0.2
            ? `rgba(242, 112, 94, ${0.55 + nearCourier * 0.45})`
            : "rgba(247, 241, 238, 0.5)";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y - postH, 1.5 + depth * 0.9 + nearCourier * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // 8. Automated Shinkansen / cron courier light streams (two staggered pulses)
      const pulses = [
        { t: courierT, color: "#FAF2F0", trail: "rgba(243, 166, 186, 0.85)" },
        { t: (courierT + 0.5) % 1, color: "#E6FAFD", trail: "rgba(114, 206, 219, 0.8)" },
      ];
      for (const pulse of pulses) {
        const idx = Math.max(0, Math.min(SAMPLES, Math.floor(pulse.t * SAMPLES)));
        const trailLen = 8;
        ctx.beginPath();
        for (let k = Math.max(0, idx - trailLen); k <= idx; k++) {
          const pt = railPts[k];
          if (k === Math.max(0, idx - trailLen)) ctx.moveTo(pt.x, pt.y - 1.5);
          else ctx.lineTo(pt.x, pt.y - 1.5);
        }
        ctx.strokeStyle = pulse.trail;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.stroke();

        const head = railPts[idx];
        ctx.fillStyle = pulse.color;
        ctx.beginPath();
        ctx.arc(head.x, head.y - 1.5, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // 9. Foreground deep indigo clouds enveloping the base
      drawCloudBand(274, 14, 0.011, drift * 1.1 + 2.8, "#0D1731", "rgba(243, 166, 186, 0.22)");
      drawCloudBand(312, 11, 0.014, -drift * 0.7 + 0.4, "#091024", "rgba(114, 206, 219, 0.14)");
    };

    let raf = 0;
    let visible = true;
    let startMs: number | null = null;

    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      if (startMs === null) startMs = now;
      drawFrame(Math.max(0, (now - startMs) / 1000) + 3.8);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (reduced || raf || !visible) return;
      raf = requestAnimationFrame(loop);
    };

    drawFrame(3.8);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(wrap);

    if (!reduced) start();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        aria-label="Painted Tokyo elevated railway viaduct with rhythmic automated cron courier lights"
        role="img"
        className="block w-full h-full object-cover"
      />
    </div>
  );
}
