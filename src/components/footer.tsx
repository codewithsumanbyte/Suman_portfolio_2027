"use client";

import { useState } from "react";
import Link from "next/link";
import { Github, Linkedin, Mail, Phone, Settings } from "lucide-react";
import { usePortfolio } from "./portfolio-provider";
import { ContactModal } from "./contact-modal";
import { FadeUp } from "./fade-up";

export function Footer() {
  const { data } = usePortfolio();
  const { profile } = data;
  const [modalOpen, setModalOpen] = useState(false);

  const [emailUser, emailDomain] = profile.email.includes("@")
    ? profile.email.split("@")
    : [profile.email, ""];

  return (
    <>
      <footer className="flex w-full flex-col items-center gap-16 bg-transparent px-6 pb-10 pt-16 sm:px-14 md:px-20">
        <FadeUp className="mx-auto w-full max-w-7xl">
          <div className="flex flex-col gap-8 rounded-2xl bg-accent p-8 text-background shadow-lg sm:p-12 md:gap-12 lg:p-20">
            <div className="text-center">
              <span className="inline-block rounded-full bg-background px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-accent md:text-sm">
                Get in touch
              </span>
            </div>

            <a
              href={`mailto:${profile.email}`}
              className="mx-auto max-w-full cursor-pointer text-center text-2xl font-bold underline decoration-2 underline-offset-8 transition-opacity hover:opacity-85 sm:text-4xl lg:text-6xl"
            >
              {emailDomain ? (
                <>
                  <span>{emailUser}@</span>
                  <br />
                  <span>{emailDomain}</span>
                </>
              ) : (
                profile.email
              )}
            </a>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex cursor-pointer items-center gap-2.5 rounded-md bg-background px-5 py-3 text-accent shadow-sm transition-all duration-150 hover:scale-[1.05] hover:bg-foreground hover:text-background"
              >
                <Mail className="h-5 w-5 sm:h-6 sm:w-6" />
                <span className="text-base font-semibold sm:text-lg">
                  Send Message
                </span>
              </button>
            </div>
          </div>
        </FadeUp>

        <div className="flex w-full flex-col items-center justify-between gap-6 text-center md:flex-row lg:mx-auto lg:max-w-7xl">
          <span className="text-sm font-medium text-foreground">
            ©2026 {profile.name}
          </span>

          <div className="flex items-center gap-7">
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="text-accent transition-transform duration-150 hover:scale-110 hover:text-accent-foreground"
            >
              <Github className="h-6 w-6" />
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="text-accent transition-transform duration-150 hover:scale-110 hover:text-accent-foreground"
            >
              <Linkedin className="h-6 w-6" />
            </a>
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email"
              className="text-accent transition-transform duration-150 hover:scale-110 hover:text-accent-foreground"
            >
              <Mail className="h-6 w-6" />
            </a>
            <a
              href={`tel:${profile.phone.replace(/\s+/g, "")}`}
              aria-label="Phone"
              className="text-accent transition-transform duration-150 hover:scale-110 hover:text-accent-foreground"
            >
              <Phone className="h-6 w-6" />
            </a>
            <Link
              href="/admin"
              aria-label="Admin panel"
              title="Admin Panel"
              className="text-muted-foreground/55 transition-all duration-150 hover:rotate-45 hover:text-accent"
            >
              <Settings className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </footer>

      <ContactModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
