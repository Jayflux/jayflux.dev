"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "./ThemeProvider";
import {
  mountPaintedScene,
  setPaintedTheme,
  type PaintedSceneName,
} from "@/lib/painted-scenes";

/**
 * Canvas host for one procedural painted scene. The canvas is sized with
 * object-fit: cover, so the scene fills any box the way the old JPGs did.
 */
export function PaintedScene({
  scene,
  className = "",
  label,
}: {
  scene: PaintedSceneName;
  className?: string;
  /** Accessible description; omit for purely decorative backdrops. */
  label?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    setPaintedTheme(resolvedTheme === "dark");
  }, [resolvedTheme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return mountPaintedScene(canvas, scene);
  }, [scene]);

  return (
    <canvas
      ref={canvasRef}
      className={`block h-full w-full object-cover ${className}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    />
  );
}
