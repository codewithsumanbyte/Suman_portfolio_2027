"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "next-themes";
import { Moon, Sun, Menu, X } from "lucide-react";
import { AnimatedLogo } from "./animated-logo";

const NAV_ROUTES = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
];

type DocumentWithTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

interface TorchPulse {
  id: number;
  x: number;
  y: number;
  maxRadius: number;
  toDark: boolean;
}

export function Navbar() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [torchPulse, setTorchPulse] = useState<TorchPulse | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleTheme = (e: MouseEvent<HTMLButtonElement>) => {
    const nextTheme = resolvedTheme === "dark" ? "light" : "dark";
    const toDark = nextTheme === "dark";

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const pulseId = Date.now();
    setTorchPulse({ id: pulseId, x, y, maxRadius, toDark });
    setTimeout(() => {
      setTorchPulse((cur) => (cur?.id === pulseId ? null : cur));
    }, 900);

    const doc = document as DocumentWithTransition;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!doc.startViewTransition || prefersReduced) {
      setTheme(nextTheme);
      return;
    }

    document.documentElement.classList.add("theme-torch-active");

    const transition = doc.startViewTransition(() => {
      document.documentElement.classList.toggle("dark", toDark);
      document.documentElement.classList.toggle("light", !toDark);
      document.documentElement.style.colorScheme = nextTheme;
      flushSync(() => {
        setTheme(nextTheme);
      });
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${maxRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 720,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {
        // Gracefully ignore interrupted transition
      });

    transition.finished
      .finally(() => {
        document.documentElement.classList.remove("theme-torch-active");
      })
      .catch(() => {});
  };

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <>
      <header className="sticky top-0 z-50 px-6 py-5 sm:mt-3 sm:px-14 md:px-20">
        <div className="mx-auto flex items-center justify-between lg:max-w-7xl">
          <Link
            href="/"
            aria-label="Return to home page"
            className="flex items-center justify-center rounded-full bg-background/70 py-1 pl-1 pr-2 backdrop-blur-sm transition-colors sm:pr-4"
          >
            <AnimatedLogo />
          </Link>

          {/* Desktop Floating Pill Navbar */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 rounded-full bg-background/80 px-2 py-2 shadow-md ring-1 ring-zinc-200 backdrop-blur-md dark:bg-zinc-900/75 dark:ring-accent/45 md:flex"
          >
            <ul className="flex items-center gap-1 text-sm font-medium">
              {NAV_ROUTES.map((route) => {
                const isActive =
                  route.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(route.href);

                return (
                  <li key={route.href} className="relative">
                    <Link
                      href={route.href}
                      className={`relative block rounded-full px-5 py-2 transition-colors duration-200 ${
                        isActive
                          ? "font-semibold text-background"
                          : "text-foreground hover:text-accent"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="navbar-active-pill"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                          className="absolute inset-0 -z-10 rounded-full bg-accent"
                        />
                      )}
                      {route.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light and dark theme"
              className="mx-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-accent transition-transform duration-200 hover:scale-110 hover:bg-accent/10"
            >
              {mounted ? (
                isDark ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )
              ) : (
                <span className="h-5 w-5" />
              )}
            </button>
          </nav>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light and dark theme"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-zinc-100/90 text-accent shadow-md ring-1 ring-zinc-200 backdrop-blur-md dark:bg-zinc-900/90 dark:ring-accent/45"
            >
              {mounted ? (
                isDark ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )
              ) : (
                <span className="h-5 w-5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-zinc-100/90 text-accent shadow-md ring-1 ring-zinc-200 backdrop-blur-md dark:bg-zinc-900/90 dark:ring-accent/45"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Torchlight Glow Wave Overlay radiating from the Toggle Button */}
      <AnimatePresence>
        {torchPulse && (
          <motion.div
            key={torchPulse.id}
            aria-hidden="true"
            initial={{ scale: 0, opacity: 0.72 }}
            animate={{ scale: 1, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: "fixed",
              left: torchPulse.x - torchPulse.maxRadius,
              top: torchPulse.y - torchPulse.maxRadius,
              width: torchPulse.maxRadius * 2,
              height: torchPulse.maxRadius * 2,
              borderRadius: "9999px",
              pointerEvents: "none",
              zIndex: 9999,
              background: torchPulse.toDark
                ? "radial-gradient(circle, transparent 62%, rgba(38, 156, 166, 0.28) 84%, rgba(38, 156, 166, 0.55) 97%, transparent 100%)"
                : "radial-gradient(circle, transparent 60%, rgba(255, 245, 200, 0.38) 82%, rgba(31, 138, 147, 0.48) 97%, transparent 100%)",
            }}
          />
        )}
      </AnimatePresence>

      {/* Mobile Full-Screen Slide Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-8 bg-background/95 backdrop-blur-lg md:hidden"
          >
            {NAV_ROUTES.map((route, i) => {
              const isActive =
                route.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(route.href);
              return (
                <motion.div
                  key={route.href}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i, duration: 0.3 }}
                >
                  <Link
                    href={route.href}
                    className={`text-4xl font-bold transition-colors ${
                      isActive
                        ? "text-accent underline decoration-accent underline-offset-8"
                        : "text-foreground hover:text-accent"
                    }`}
                  >
                    {route.label}
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
