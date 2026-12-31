"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { usePortfolio } from "./portfolio-provider";

export function AnimatedLogo() {
  const { data } = usePortfolio();
  const { name, shortName, portrait } = data.profile;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.88 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="group flex items-center gap-3"
    >
      {/* Circular Portrait Emblem with Subtle Accent Ring */}
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center sm:h-12 sm:w-12">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full p-[2px] opacity-80 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "conic-gradient(from 0deg, hsl(var(--accent)), hsl(var(--accent) / 0.25), hsl(var(--accent)))",
          }}
        >
          <span className="block h-full w-full rounded-full bg-background" />
        </span>

        <motion.div
          whileHover={{ scale: 1.06 }}
          transition={{ type: "spring", stiffness: 360, damping: 22 }}
          className="relative h-[38px] w-[38px] overflow-hidden rounded-full bg-white shadow-sm ring-1 ring-black/5 dark:bg-zinc-900 dark:ring-white/10 sm:h-[42px] sm:w-[42px]"
        >
          <Image
            src={portrait}
            alt={name}
            fill
            sizes="48px"
            priority
            unoptimized
            className="object-cover object-top"
          />
        </motion.div>

        <span
          aria-hidden="true"
          className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background bg-accent"
        />
      </div>

      <span className="hidden text-base font-bold tracking-tight text-foreground transition-colors duration-200 group-hover:text-accent sm:inline-block">
        {shortName}
        <span className="text-accent">.</span>
      </span>
    </motion.div>
  );
}
