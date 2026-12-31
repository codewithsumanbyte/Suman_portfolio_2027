"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import type { ProjectItem } from "@/lib/portfolio-types";

interface ProjectMockupProps {
  project: ProjectItem;
}

export function ProjectMockup({ project }: ProjectMockupProps) {
  // Always prefer uploaded reference photo when present!
  if (project.referenceImage) {
    return (
      <div className="overflow-hidden rounded-xl border border-accent/20 bg-white shadow-xl dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-border bg-muted px-4 py-2 text-xs">
          <span className="truncate font-semibold text-foreground">
            {project.title}
          </span>
          <span className="shrink-0 font-mono text-[11px] font-semibold text-accent">
            {project.category}
          </span>
        </div>
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-950">
          <Image
            src={project.referenceImage}
            alt={project.title}
            fill
            unoptimized
            className="object-cover transition-transform duration-500 hover:scale-[1.03]"
          />
        </div>
      </div>
    );
  }

  const type = project.mockupType;

  if (type === "raileta") {
    return (
      <div className="overflow-hidden rounded-xl border border-accent/20 bg-white shadow-xl dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-border bg-muted px-4 py-2.5 text-xs">
          <span className="font-semibold text-foreground">
            RailETA — Multi-Quantile ETA Engine
          </span>
          <span className="font-mono font-semibold text-accent">&lt;1.2 ms CPU</span>
        </div>

        <div className="space-y-4 p-5">
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-lg border border-border bg-background p-2.5">
              <div className="text-sm font-bold text-accent sm:text-base">
                11,113+
              </div>
              <div className="text-xs text-muted-foreground">Trains</div>
            </div>
            <div className="rounded-lg border border-border bg-background p-2.5">
              <div className="text-sm font-bold text-accent sm:text-base">
                8,990+
              </div>
              <div className="text-xs text-muted-foreground">Stations</div>
            </div>
            <div className="rounded-lg border border-border bg-background p-2.5">
              <div className="text-sm font-bold text-accent sm:text-base">
                &lt;35 ms
              </div>
              <div className="text-xs text-muted-foreground">API Time</div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-background p-3">
            <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
              <span>Delay Propagation Curve</span>
              <span className="font-mono text-accent">P10 · P50 · P90</span>
            </div>
            <svg viewBox="0 0 300 96" className="h-24 w-full" aria-hidden="true">
              <path
                d="M10 74 Q80 60, 145 45 T290 16 L290 54 Q210 68, 145 72 T10 86 Z"
                fill="hsl(var(--accent) / 0.14)"
              />
              <motion.path
                d="M10 80 Q80 66, 145 56 T290 32"
                fill="none"
                stroke="hsl(var(--accent))"
                strokeWidth="2.8"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
              <circle cx="145" cy="56" r="4.5" fill="hsl(var(--accent))" />
              <circle cx="290" cy="32" r="4.5" fill="hsl(var(--accent))" />
            </svg>
          </div>
        </div>
      </div>
    );
  }

  if (type === "nlp") {
    const categories = [
      { label: "Billing", value: 94 },
      { label: "Refund", value: 91 },
      { label: "Technical", value: 89 },
      { label: "Product", value: 88 },
      { label: "Cancellation", value: 87 },
    ];
    return (
      <div className="overflow-hidden rounded-xl border border-accent/20 bg-white shadow-xl dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-border bg-muted px-4 py-2.5 text-xs">
          <span className="font-semibold text-foreground">
            Support Ticket Classifier — NLP
          </span>
          <span className="font-mono font-semibold text-accent">90.0% Acc</span>
        </div>

        <div className="space-y-3 p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Calibrated Category Confidence</span>
            <span className="font-semibold text-foreground">
              90.8% Macro Prec.
            </span>
          </div>
          {categories.map((cat, idx) => (
            <div key={cat.label} className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-foreground">{cat.label}</span>
                <span className="font-mono font-semibold text-accent">
                  {cat.value}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${cat.value}%` }}
                  transition={{
                    duration: 0.65,
                    delay: idx * 0.07,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="h-full rounded-full bg-accent"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === "spotify") {
    const bars = [
      { label: "US", h: 92 },
      { label: "UK", h: 74 },
      { label: "IN", h: 86 },
      { label: "BR", h: 68 },
      { label: "DE", h: 61 },
      { label: "JP", h: 79 },
      { label: "FR", h: 55 },
    ];

    return (
      <div className="overflow-hidden rounded-xl border border-accent/20 bg-white shadow-xl dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-border bg-muted px-4 py-2.5 text-xs">
          <span className="font-semibold text-foreground">
            OWL AI — Spotify Global BI
          </span>
          <span className="font-mono font-semibold text-accent">Power BI</span>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex h-32 items-end gap-2.5 border-b border-border px-1 pb-1 pt-2">
            {bars.map((bar, idx) => (
              <div
                key={bar.label}
                className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
              >
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${bar.h}%` }}
                  transition={{
                    duration: 0.65,
                    delay: idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="w-full rounded-t-md bg-accent"
                  style={{ opacity: 0.55 + (idx % 3) * 0.2 }}
                />
                <span className="text-[11px] font-medium text-muted-foreground">
                  {bar.label}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Regional Streaming Velocity</span>
            <span className="font-semibold text-accent">Jan – Mar 2026</span>
          </div>
        </div>
      </div>
    );
  }

  // Clean fallback card for brand-new projects before a photo is uploaded
  return (
    <div className="overflow-hidden rounded-xl border border-accent/20 bg-white shadow-xl dark:bg-zinc-900">
      <div className="flex items-center justify-between border-b border-border bg-muted px-4 py-2.5 text-xs">
        <span className="font-semibold text-foreground">{project.title}</span>
        <span className="font-mono font-semibold text-accent">
          {project.category}
        </span>
      </div>
      <div className="space-y-4 p-6">
        <p className="text-sm font-medium text-muted-foreground">
          {project.subtitle}
        </p>
        {project.metrics.length > 0 && (
          <div className="grid grid-cols-2 gap-2.5">
            {project.metrics.slice(0, 4).map((m) => (
              <div
                key={m.label}
                className="rounded-lg border border-border bg-background p-3 text-center"
              >
                <div className="text-sm font-bold text-accent">{m.value}</div>
                <div className="text-xs text-muted-foreground">{m.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
