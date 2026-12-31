"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Award, GraduationCap, MapPin, Briefcase } from "lucide-react";
import { usePortfolio } from "@/components/portfolio-provider";
import { FadeUp } from "@/components/fade-up";

export default function AboutPage() {
  const { data } = usePortfolio();
  const { profile, experience, education, certifications } = data;

  return (
    <div className="px-6 py-12 sm:px-14 sm:py-16 md:px-20">
      <div className="mx-auto max-w-7xl space-y-24">
        {/* Hero Intro with Live Portrait */}
        <section className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-sm lg:col-span-5 lg:mx-0"
          >
            <div className="group relative overflow-hidden rounded-2xl border border-accent/25 bg-zinc-100 p-3 shadow-lg transition-transform duration-300 hover:-translate-y-1 dark:bg-zinc-900">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-white dark:bg-zinc-800">
                <Image
                  src={profile.portrait}
                  alt={profile.name}
                  fill
                  priority
                  unoptimized
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-3 flex items-center justify-between px-1 text-xs font-medium text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {profile.name}
                </span>
                <span className="inline-flex items-center gap-1 text-accent">
                  <MapPin className="h-3.5 w-3.5" />
                  {profile.location}
                </span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6 lg:col-span-7"
          >
            <h1 className="text-4xl font-bold tracking-tight text-accent sm:text-5xl md:text-6xl">
              Hi, I&apos;m {profile.name}
            </h1>
            <p className="text-base font-medium leading-relaxed text-zinc-800 dark:text-zinc-200 sm:text-lg">
              {profile.summary}
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-sm font-medium text-muted-foreground">
              {profile.degreeBadge && (
                <span className="rounded-full border border-accent/25 bg-accent/5 px-4 py-1.5 text-accent">
                  {profile.degreeBadge}
                </span>
              )}
              {profile.cgpaBadge && (
                <span className="rounded-full border border-border px-4 py-1.5">
                  {profile.cgpaBadge}
                </span>
              )}
              {profile.phone && (
                <span className="rounded-full border border-border px-4 py-1.5">
                  {profile.phone}
                </span>
              )}
            </div>
          </motion.div>
        </section>

        {/* Experience Timeline */}
        <section className="space-y-10 border-t border-border pt-14">
          <FadeUp>
            <div className="flex items-center gap-3">
              <Briefcase className="h-6 w-6 text-accent" />
              <h2 className="text-2xl font-semibold text-accent sm:text-4xl">
                Experience
              </h2>
            </div>
          </FadeUp>

          <div className="relative space-y-10 border-l-2 border-accent/40 pl-6 sm:pl-10">
            {experience.map((item, idx) => (
              <FadeUp key={item.id} delay={idx * 0.08} className="relative">
                <span className="absolute -left-[33px] top-1.5 h-4 w-4 rounded-full border-4 border-background bg-accent sm:-left-[49px]" />
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xl font-bold text-foreground sm:text-2xl">
                    {item.role} —{" "}
                    <span className="text-accent">{item.company}</span>
                  </h3>
                  <span className="font-mono text-xs font-semibold text-muted-foreground sm:text-sm">
                    {item.period}
                  </span>
                </div>
                {item.location && (
                  <p className="mt-1 text-xs font-medium text-muted-foreground">
                    {item.location}
                  </p>
                )}
                <ul className="mt-4 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-base">
                  {item.highlights.filter(Boolean).map((bullet, bi) => (
                    <li key={`${item.id}-${bi}`}>{bullet}</li>
                  ))}
                </ul>
              </FadeUp>
            ))}
          </div>
        </section>

        {/* Education Timeline */}
        <section className="space-y-10 border-t border-border pt-14">
          <FadeUp>
            <div className="flex items-center gap-3">
              <GraduationCap className="h-6 w-6 text-accent" />
              <h2 className="text-2xl font-semibold text-accent sm:text-4xl">
                Education
              </h2>
            </div>
          </FadeUp>

          <div className="relative space-y-8 border-l-2 border-accent/40 pl-6 sm:pl-10">
            {education.map((edu, idx) => (
              <FadeUp key={edu.id} delay={idx * 0.08} className="relative">
                <span className="absolute -left-[33px] top-1.5 h-4 w-4 rounded-full border-4 border-background bg-accent sm:-left-[49px]" />
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xl font-bold text-foreground sm:text-2xl">
                    {edu.institution}
                  </h3>
                  <span className="font-mono text-xs font-semibold text-muted-foreground sm:text-sm">
                    {edu.period}
                  </span>
                </div>
                <p className="mt-2 text-base font-medium text-zinc-800 dark:text-zinc-200">
                  {edu.degree}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {edu.location} ·{" "}
                  <span className="font-semibold text-accent">{edu.score}</span>
                </p>
              </FadeUp>
            ))}
          </div>
        </section>

        {/* Certifications */}
        <section className="space-y-8 border-t border-border pt-14">
          <FadeUp>
            <div className="flex items-center gap-3">
              <Award className="h-6 w-6 text-accent" />
              <h2 className="text-2xl font-semibold text-accent sm:text-4xl">
                Certifications
              </h2>
            </div>
          </FadeUp>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {certifications.map((cert, idx) => (
              <FadeUp key={cert.id} delay={idx * 0.07}>
                <div className="h-full rounded-xl border border-accent/20 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-accent dark:bg-zinc-900">
                  <div className="text-lg font-bold text-foreground">
                    {cert.title}
                  </div>
                  <div className="mt-1.5 text-sm font-medium text-accent">
                    {cert.issuer}
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
