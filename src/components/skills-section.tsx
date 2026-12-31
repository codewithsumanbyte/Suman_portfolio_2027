"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import {
  Boxes,
  ChartSpline,
  GitBranch,
  MessageSquareText,
  SearchCode,
  Sigma,
  SlidersHorizontal,
  Split,
  TrendingUp,
} from "lucide-react";
import { usePortfolio } from "./portfolio-provider";
import type { SkillItem } from "@/lib/portfolio-types";
import { FadeUp } from "./fade-up";

function renderConceptIcon(type: SkillItem["lucideIcon"], color: string) {
  const props = { className: "h-5 w-5 sm:h-6 sm:w-6", style: { color } };
  switch (type) {
    case "nlp":
      return <MessageSquareText {...props} />;
    case "logistic":
      return <TrendingUp {...props} />;
    case "quantile":
      return <ChartSpline {...props} />;
    case "classification":
      return <GitBranch {...props} />;
    case "clustering":
      return <Boxes {...props} />;
    case "eda":
      return <SearchCode {...props} />;
    case "feature":
      return <SlidersHorizontal {...props} />;
    case "stats":
      return <Sigma {...props} />;
    case "ab":
      return <Split {...props} />;
    default:
      return <SlidersHorizontal {...props} />;
  }
}

export function SkillsSection() {
  const { data } = usePortfolio();

  return (
    <section className="overflow-hidden px-6 py-24 sm:px-14 sm:py-32 md:px-20">
      <div className="relative mx-auto max-w-7xl">
        <FadeUp>
          <h2 className="text-2xl font-semibold text-accent sm:text-4xl">
            Skills
          </h2>
        </FadeUp>

        <div className="mt-8 space-y-8">
          {data.skills.map((group) => (
            <div key={group.id}>
              <span className="text-xs font-semibold uppercase tracking-wider text-foreground sm:text-sm">
                {group.category}
              </span>

              <div className="mt-3 flex flex-wrap gap-3 sm:gap-4">
                {group.items.map((skill, idx) => (
                  <motion.div
                    key={skill.id}
                    initial={{ opacity: 0, x: -64 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.48,
                      delay: Math.min(idx * 0.045, 0.36),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{ y: -3, scale: 1.03 }}
                    className="flex w-max items-center gap-2.5 overflow-hidden rounded-lg border border-accent/20 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 shadow-sm transition-colors duration-200 hover:border-accent/60 dark:bg-zinc-900 dark:text-zinc-100 sm:text-base md:px-5 md:py-3"
                  >
                    {skill.icon ? (
                      <span
                        className={`relative flex h-6 w-6 shrink-0 items-center justify-center sm:h-7 sm:w-7 ${
                          skill.darkPad
                            ? "dark:rounded-md dark:bg-white/95 dark:p-0.5"
                            : ""
                        }`}
                      >
                        <Image
                          src={skill.icon}
                          alt={`${skill.name} logo`}
                          width={28}
                          height={28}
                          unoptimized
                          className={`h-full w-full object-contain ${
                            skill.darkInvert ? "dark:invert" : ""
                          }`}
                        />
                      </span>
                    ) : (
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md sm:h-7 sm:w-7"
                        style={{ backgroundColor: `${skill.color}1A` }}
                      >
                        {renderConceptIcon(skill.lucideIcon, skill.color)}
                      </span>
                    )}
                    <span>{skill.name}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
