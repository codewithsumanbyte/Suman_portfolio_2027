"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { usePortfolio } from "./portfolio-provider";
import { ProjectMockup } from "./project-mockup";
import { FadeUp } from "./fade-up";

export function ProjectsShowcase() {
  const { data } = usePortfolio();
  const projects = data.projects;
  const [activeIndex, setActiveIndex] = useState(0);
  const [tilt, setTilt] = useState({ rx: 2, ry: -6 });

  const safeIndex = activeIndex < projects.length ? activeIndex : 0;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 10,
      ry: (x - 0.5) * 12,
    });
  };

  const resetTilt = () => {
    setTilt({ rx: 2, ry: -6 });
  };

  if (projects.length === 0) return null;

  return (
    <section className="overflow-hidden px-6 py-20 sm:px-14 sm:py-28 md:px-20">
      <div className="relative mx-auto max-w-7xl">
        <FadeUp>
          <h2 className="text-2xl font-semibold text-accent sm:text-3xl">
            My projects
          </h2>
        </FadeUp>

        <div className="grid grid-cols-1 items-center gap-12 py-12 lg:grid-cols-12 lg:gap-10 lg:py-16">
          {/* Interactive Priority-Numbered Project List */}
          <div className="flex flex-col gap-7 sm:gap-9 lg:col-span-7">
            {projects.slice(0, 6).map((project, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={project.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  className="group flex w-full cursor-pointer gap-4 text-left"
                >
                  <span
                    className={`text-3xl font-semibold transition-colors duration-300 sm:text-5xl lg:text-6xl ${
                      isActive
                        ? "text-accent"
                        : "text-accent/45 group-hover:text-accent/80"
                    }`}
                  >
                    {idx + 1}.
                  </span>

                  <div className="flex flex-col gap-2">
                    <div className="relative max-w-max">
                      <span
                        className={`block text-3xl font-semibold transition-colors duration-300 sm:text-5xl lg:text-6xl ${
                          isActive
                            ? "text-accent"
                            : "text-accent/55 group-hover:text-accent/90"
                        }`}
                      >
                        {project.title}
                      </span>
                      <span
                        className={`mt-1 block h-1 rounded-full bg-accent transition-all duration-300 ${
                          isActive ? "w-full" : "w-0 group-hover:w-full"
                        }`}
                      />
                    </div>

                    <p className="max-w-xl text-sm font-semibold text-muted-foreground sm:text-base lg:text-lg">
                      {project.tags.map((tag) => `#${tag}`).join(" ")}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Floating 3D-Angled Cross-Fading Preview Card */}
          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={resetTilt}
            className="lg:col-span-5"
            style={{ perspective: "1200px" }}
          >
            <motion.div
              animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
              transition={{ type: "spring", stiffness: 210, damping: 22 }}
              style={{ transformStyle: "preserve-3d" }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={projects[safeIndex].id}
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -14, scale: 0.96 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ProjectMockup project={projects[safeIndex]} />
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </div>

        <Link
          href="/projects"
          className="group relative inline-flex max-w-max items-center gap-2 text-base font-semibold text-accent sm:text-lg md:text-xl"
        >
          <span className="relative">
            See more projects
            <span className="block h-0.5 w-0 bg-accent transition-all duration-300 group-hover:w-full" />
          </span>
          <ArrowUpRight className="h-5 w-5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}
