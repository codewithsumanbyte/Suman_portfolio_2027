"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { usePortfolio } from "./portfolio-provider";
import { hexToRgbTuple } from "@/lib/color-utils";

interface BlobNode {
  x: number;
  y: number;
  radius: number;
  ease: number;
  stretch: number;
  angle: number;
}

export function RibbonCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { resolvedTheme } = useTheme();
  const { data } = usePortfolio();

  const settingsRef = useRef({
    theme: "light",
    effect: data.appearance.backgroundEffect,
    intensity: data.appearance.effectIntensity,
    size: data.appearance.effectSize,
    accentHex: data.appearance.accentHex,
  });

  useEffect(() => {
    settingsRef.current = {
      theme: resolvedTheme === "dark" ? "dark" : "light",
      effect: data.appearance.backgroundEffect,
      intensity: data.appearance.effectIntensity,
      size: data.appearance.effectSize,
      accentHex: data.appearance.accentHex,
    };
  }, [resolvedTheme, data.appearance]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const target = { x: width * 0.5, y: height * 0.5 };
    const smoothPos = { x: target.x, y: target.y };
    let active = false;
    let opacity = 0;
    let lastMoveTime = 0;
    let phase = 0;
    let rafId = 0;

    const blobs: BlobNode[] = [
      { x: target.x, y: target.y, radius: 135, ease: 0.17, stretch: 1, angle: 0 },
      { x: target.x, y: target.y, radius: 108, ease: 0.11, stretch: 1, angle: 0 },
      { x: target.x, y: target.y, radius: 84, ease: 0.07, stretch: 1, angle: 0 },
      { x: target.x, y: target.y, radius: 62, ease: 0.045, stretch: 1, angle: 0 },
    ];

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (!active) {
        for (const b of blobs) {
          b.x = e.clientX;
          b.y = e.clientY;
        }
        smoothPos.x = e.clientX;
        smoothPos.y = e.clientY;
      }
      target.x = e.clientX;
      target.y = e.clientY;
      active = true;
      lastMoveTime = performance.now();
    };

    const onPointerLeave = () => {
      active = false;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    const drawSoftBlob = (
      x: number,
      y: number,
      radius: number,
      scaleX: number,
      scaleY: number,
      angle: number,
      rgb: string,
      alpha: number
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(scaleX, scaleY);

      const grad = ctx.createRadialGradient(0, 0, radius * 0.04, 0, 0, radius);
      grad.addColorStop(0, `rgba(${rgb}, ${alpha})`);
      grad.addColorStop(0.45, `rgba(${rgb}, ${alpha * 0.52})`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      phase += 0.03;
      const cfg = settingsRef.current;
      const isDark = cfg.theme === "dark";
      const rgb = hexToRgbTuple(cfg.accentHex);
      const mult = cfg.intensity;
      const sizeMult = cfg.size;

      ctx.clearRect(0, 0, width, height);

      if (cfg.effect === "none") {
        rafId = requestAnimationFrame(render);
        return;
      }

      const now = performance.now();
      const idleMs = now - lastMoveTime;
      const targetOpacity = active ? (idleMs > 2200 ? 0.4 : 1) : 0;
      opacity += (targetOpacity - opacity) * 0.06;

      smoothPos.x += (target.x - smoothPos.x) * 0.14;
      smoothPos.y += (target.y - smoothPos.y) * 0.14;

      if (cfg.effect === "liquid" && opacity > 0.005) {
        for (let i = 0; i < blobs.length; i++) {
          const b = blobs[i];
          const leaderX = i === 0 ? target.x : blobs[i - 1].x;
          const leaderY = i === 0 ? target.y : blobs[i - 1].y;
          const dx = leaderX - b.x;
          const dy = leaderY - b.y;
          const speed = Math.hypot(dx, dy);

          b.x += dx * b.ease;
          b.y += dy * b.ease;
          if (speed > 0.35) b.angle = Math.atan2(dy, dx);

          const wobble = Math.sin(phase + i * 1.4) * 0.06;
          const desiredStretch = 1 + Math.min(speed / 90, 0.6) + wobble;
          b.stretch += (desiredStretch - b.stretch) * 0.14;

          const squash = 1 / Math.max(0.7, Math.sqrt(b.stretch));
          const baseAlpha = (isDark ? 0.2 : 0.16) - i * 0.025;

          drawSoftBlob(
            b.x,
            b.y,
            b.radius * sizeMult,
            b.stretch,
            squash,
            b.angle,
            rgb,
            Math.max(0.02, Math.min(0.6, baseAlpha * mult)) * opacity
          );
        }
      } else if (cfg.effect === "torchlight" && opacity > 0.005) {
        const radius = 280 * sizeMult;
        const grad = ctx.createRadialGradient(
          smoothPos.x,
          smoothPos.y,
          12,
          smoothPos.x,
          smoothPos.y,
          radius
        );
        const coreAlpha = Math.min(0.48, (isDark ? 0.24 : 0.18) * mult) * opacity;
        grad.addColorStop(0, `rgba(${rgb}, ${coreAlpha})`);
        grad.addColorStop(0.35, `rgba(${rgb}, ${coreAlpha * 0.52})`);
        grad.addColorStop(0.7, `rgba(${rgb}, ${coreAlpha * 0.15})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(smoothPos.x, smoothPos.y, radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (cfg.effect === "aurora") {
        // Gentle ambient drifting liquid orbs + soft cursor pull
        const cx1 = width * 0.25 + Math.sin(phase * 0.45) * 140 + (smoothPos.x - width * 0.5) * 0.12;
        const cy1 = height * 0.28 + Math.cos(phase * 0.35) * 90 + (smoothPos.y - height * 0.5) * 0.12;
        const cx2 = width * 0.78 + Math.cos(phase * 0.4) * 150 + (smoothPos.x - width * 0.5) * 0.1;
        const cy2 = height * 0.65 + Math.sin(phase * 0.5) * 100 + (smoothPos.y - height * 0.5) * 0.1;
        const alphaBase = Math.min(0.35, (isDark ? 0.18 : 0.13) * mult);

        drawSoftBlob(cx1, cy1, 300 * sizeMult, 1.2, 0.9, phase * 0.2, rgb, alphaBase);
        drawSoftBlob(cx2, cy2, 260 * sizeMult, 0.95, 1.15, -phase * 0.15, rgb, alphaBase * 0.85);
        if (opacity > 0.01) {
          drawSoftBlob(
            smoothPos.x,
            smoothPos.y,
            190 * sizeMult,
            1,
            1,
            0,
            rgb,
            alphaBase * 0.7 * opacity
          );
        }
      }

      rafId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  );
}
