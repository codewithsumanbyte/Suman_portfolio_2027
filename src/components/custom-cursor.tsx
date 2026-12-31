"use client";

import { useEffect, useRef, useState } from "react";
import { usePortfolio } from "./portfolio-provider";
import { hexToRgbTuple } from "@/lib/color-utils";

export function CustomCursor() {
  const { data } = usePortfolio();
  const { cursorStyle, accentHex, showCursorOnlyOnHover } = data.appearance;

  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (cursorStyle === "default") {
      setEnabled(false);
      document.documentElement.classList.remove("has-custom-cursor");
      return;
    }

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) {
      setEnabled(false);
      return;
    }

    setEnabled(true);
    if (cursorStyle === "dot") {
      document.documentElement.classList.add("has-custom-cursor");
    } else {
      document.documentElement.classList.remove("has-custom-cursor");
    }

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [cursorStyle]);

  useEffect(() => {
    if (!enabled) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let visible = false;
    let hovering = false;
    let pressed = false;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      visible = true;

      const target = e.target as HTMLElement | null;
      hovering = Boolean(
        target?.closest("a, button, input, textarea, select, [role='button'], .cursor-pointer")
      );
    };

    const onLeave = () => {
      visible = false;
    };

    const onDown = () => {
      pressed = true;
    };

    const onUp = () => {
      pressed = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);

    const tick = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;

      const shouldShow = visible && (!showCursorOnlyOnHover || hovering);
      const scale = pressed ? 0.82 : hovering ? 1.55 : 1;

      ring.style.opacity = shouldShow ? "1" : "0";
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${scale})`;

      if (dot) {
        dot.style.opacity = visible ? "1" : "0";
        dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${
          pressed ? 0.65 : hovering ? 0.5 : 1
        })`;
      }

      rafId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [enabled, showCursorOnlyOnHover]);

  if (!enabled) return null;

  const rgb = hexToRgbTuple(accentHex);

  return (
    <>
      {cursorStyle === "ring" && (
        <div
          ref={ringRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[9998] h-9 w-9 rounded-full border-2 transition-[opacity,border-color,background-color] duration-150"
          style={{
            borderColor: `rgba(${rgb}, 0.72)`,
            backgroundColor: `rgba(${rgb}, 0.08)`,
            opacity: 0,
            willChange: "transform, opacity",
          }}
        />
      )}

      {cursorStyle === "dot" && (
        <>
          <div
            ref={ringRef}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-[9997] h-8 w-8 rounded-full border transition-opacity duration-150"
            style={{
              borderColor: `rgba(${rgb}, 0.55)`,
              opacity: 0,
              willChange: "transform, opacity",
            }}
          />
          <div
            ref={dotRef}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-[9998] h-2.5 w-2.5 rounded-full transition-opacity duration-150"
            style={{
              backgroundColor: accentHex,
              opacity: 0,
              willChange: "transform, opacity",
            }}
          />
        </>
      )}

      {cursorStyle === "spotlight" && (
        <div
          ref={ringRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[9998] h-16 w-16 rounded-full transition-opacity duration-150"
          style={{
            background: `radial-gradient(circle, rgba(${rgb}, 0.34) 0%, rgba(${rgb}, 0.12) 48%, transparent 75%)`,
            opacity: 0,
            willChange: "transform, opacity",
          }}
        />
      )}
    </>
  );
}
