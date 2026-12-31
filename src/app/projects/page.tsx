"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Github, ExternalLink, Globe } from "lucide-react";
import { usePortfolio } from "@/components/portfolio-provider";
import { ProjectMockup } from "@/components/project-mockup";
import { FadeUp } from "@/components/fade-up";

export default function ProjectsPage() {
  const { data } = usePortfolio();
  const [filter, setFilter] = useState<string>("All");

  const filters = useMemo(() => {
    const cats = Array.from(new Set(data.projects.map((p) => p.category)));
    return ["All", ...cats];
  }, [data.projects]);

  const filtered =
    filter === "All"
      ? data.projects
      : data.projects.filter((p) => p.category === filter);

  return (
    <div className="px-6 py-12 sm:px-14 sm:py-16 md:px-20">
      <div className="mx-auto max-w-7xl space-y-12">
        <FadeUp className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight text-accent sm:text-5xl md:text-6xl">
            Projects
          </h1>
          <p className="max-w-2xl text-base font-medium text-muted-foreground sm:text-lg">
            End-to-end machine learning forecasting systems, NLP pipelines, and
            interactive analytics dashboards — ordered by priority.
          </p>
        </FadeUp>

        {/* Animated Filter Pill Strip */}
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => {
            const active = filter === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`relative cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "text-background"
                    : "border border-border text-foreground hover:border-accent hover:text-accent"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="project-filter-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-accent"
                  />
                )}
                {item}
              </button>
            );
          })}
        </div>

        {/* Detailed Project Grid */}
        <motion.div layout className="space-y-10">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, idx) => (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-1 items-center gap-8 rounded-2xl border border-accent/20 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-lg dark:bg-zinc-900 sm:p-8 lg:grid-cols-12"
              >
                <div className="lg:col-span-5">
                  <ProjectMockup project={project} />
                </div>

                <div className="space-y-5 lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-block rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
                        {project.category}
                      </span>
                      <span className="text-xs font-mono text-muted-foreground">
                        #{idx + 1}
                      </span>
                    </div>
                    <h2 className="mt-3 text-2xl font-bold text-foreground sm:text-3xl">
                      {project.title}
                    </h2>
                    <p className="mt-1 text-sm font-semibold text-accent">
                      {project.subtitle}
                    </p>
                  </div>

                  <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-base">
                    {project.highlights.filter(Boolean).map((bullet, bi) => (
                      <li key={`${project.id}-${bi}`}>{bullet}</li>
                    ))}
                  </ul>

                  {project.metrics.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {project.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="rounded-lg border border-border bg-background px-3 py-2 text-center"
                        >
                          <div className="text-sm font-bold text-accent sm:text-base">
                            {m.value}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {m.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
                    <div className="flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs font-semibold text-muted-foreground sm:text-sm"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-accent/40 px-4 py-2 text-xs font-semibold text-accent transition hover:bg-accent hover:text-background sm:text-sm"
                        >
                          <Globe className="h-4 w-4" />
                          Live Demo
                        </a>
                      )}
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-background transition-transform hover:scale-105 sm:text-sm"
                        >
                          <Github className="h-4 w-4" />
                          Source Code
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
