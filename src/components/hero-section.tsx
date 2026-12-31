"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { usePortfolio } from "./portfolio-provider";

export function HeroSection() {
  const { data } = usePortfolio();
  const { name, role, heroSummary, heroHighlights } = data.profile;

  const containerRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const yOffset = useTransform(scrollYProgress, [0, 1], ["0vh", "18vh"]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  return (
    <motion.section
      ref={containerRef}
      style={{ y: yOffset, opacity }}
      className="flex max-h-[960px] min-h-[calc(100vh-140px)] items-center px-6 sm:px-14 md:h-[calc(100vh-140px)] md:min-h-[600px] md:px-20"
    >
      <div className="w-full">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 120 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="py-2 text-5xl font-bold tracking-tight text-accent sm:text-6xl md:text-7xl xl:text-8xl">
              {name}
            </h1>
            <span className="mt-1 block text-xl font-semibold text-zinc-900 dark:text-zinc-100 md:text-3xl">
              {role}
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 120 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.75,
              delay: 0.14,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <p className="mt-8 max-w-3xl text-base font-semibold leading-relaxed text-zinc-900 dark:text-zinc-200 md:text-xl">
              {heroSummary}{" "}
              {heroHighlights.length > 0 && (
                <>
                  Skilled in{" "}
                  {heroHighlights.map((item, i) => (
                    <span key={`${item}-${i}`}>
                      {i > 0 && i === heroHighlights.length - 1
                        ? ", and "
                        : i > 0
                        ? ", "
                        : ""}
                      <span className="font-semibold text-accent">{item}</span>
                    </span>
                  ))}
                  .
                </>
              )}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/projects"
                className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-background shadow-sm transition-transform duration-200 hover:scale-[1.04] sm:text-base"
              >
                Explore Projects
                <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </Link>

              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-background/80 px-6 py-3 text-sm font-semibold text-foreground backdrop-blur-sm transition-all duration-200 hover:scale-[1.03] hover:border-accent hover:text-accent sm:text-base"
              >
                About Me
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
