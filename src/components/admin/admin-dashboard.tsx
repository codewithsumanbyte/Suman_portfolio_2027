"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  Award,
  Briefcase,
  Check,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  ImagePlus,
  Lock,
  LogOut,
  Palette,
  Plus,
  Save,
  Sparkles,
  Trash2,
  User,
  Wrench,
} from "lucide-react";
import { usePortfolio } from "@/components/portfolio-provider";
import type {
  BackgroundEffect,
  CursorStyle,
  PortfolioData,
  ProjectItem,
  SkillItem,
} from "@/lib/portfolio-types";
import type { StorageStatus } from "@/lib/portfolio-store";

type TabId =
  | "profile"
  | "projects"
  | "skills"
  | "experience"
  | "education"
  | "appearance";

const TABS: { id: TabId; label: string; icon: typeof User }[] = [
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "profile", label: "Profile & Hero", icon: User },
  { id: "education", label: "Education & Certs", icon: GraduationCap },
  { id: "appearance", label: "Cursor & Liquid", icon: Palette },
];

const ACCENT_PRESETS = [
  { name: "Teal", hex: "#1F8A93" },
  { name: "Emerald", hex: "#0E7C61" },
  { name: "Cobalt", hex: "#1D4ED8" },
  { name: "Indigo", hex: "#4F46E5" },
  { name: "Violet", hex: "#7C3AED" },
  { name: "Rose", hex: "#BE123C" },
  { name: "Amber", hex: "#B45309" },
];

const CURSOR_OPTIONS: { id: CursorStyle; title: string; desc: string }[] = [
  { id: "default", title: "System Default", desc: "Clean native pointer" },
  { id: "ring", title: "Ring Follow", desc: "Sleek lagging circle that expands on hover" },
  { id: "dot", title: "Magnetic Dot", desc: "Crisp center dot with soft trailing halo" },
  { id: "spotlight", title: "Glow Spotlight", desc: "Soft accent aura illuminating buttons" },
];

const BG_OPTIONS: { id: BackgroundEffect; title: string; desc: string }[] = [
  { id: "liquid", title: "Liquid Flow", desc: "Organic mercury-like drops trailing your cursor" },
  { id: "torchlight", title: "Torchlight Follow", desc: "Soft radial light beam following your mouse" },
  { id: "aurora", title: "Ambient Aurora", desc: "Slow breathing liquid orbs drifting gently" },
  { id: "none", title: "Minimal None", desc: "Pure spotless solid background" },
];

const LUCIDE_ICON_OPTIONS: { value: NonNullable<SkillItem["lucideIcon"]>; label: string }[] = [
  { value: "nlp", label: "NLP / Chat" },
  { value: "logistic", label: "Trend Line" },
  { value: "quantile", label: "Curve / Spline" },
  { value: "classification", label: "Branch / Tree" },
  { value: "clustering", label: "Clusters / Boxes" },
  { value: "eda", label: "Search / EDA" },
  { value: "feature", label: "Sliders / Features" },
  { value: "stats", label: "Sigma / Stats" },
  { value: "ab", label: "Split / A-B Test" },
];

function moveItem<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [picked] = copy.splice(from, 1);
  copy.splice(to, 0, picked);
  return copy;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function AdminDashboard({
  initialAuthed,
  storageStatus,
}: {
  initialAuthed: boolean;
  storageStatus?: StorageStatus;
}) {
  const { data: liveData, setData: setLiveData } = usePortfolio();
  const [authed, setAuthed] = useState(initialAuthed);
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  const [draft, setDraft] = useState<PortfolioData>(liveData);
  const [tab, setTab] = useState<TabId>("projects");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  // Sync draft helper
  const updateDraft = (updater: (prev: PortfolioData) => PortfolioData) => {
    setDraft((prev) => {
      const next = updater(prev);
      setDirty(true);
      return next;
    });
  };

  // Live preview appearance right away while editing!
  const updateAppearance = (patch: Partial<PortfolioData["appearance"]>) => {
    setDraft((prev) => {
      const next: PortfolioData = {
        ...prev,
        appearance: { ...prev.appearance, ...patch },
      };
      setLiveData(next);
      return next;
    });
    setDirty(true);
  };

  const showToast = (kind: "ok" | "err", text: string) => {
    setToast({ kind, text });
    setTimeout(() => setToast(null), 3200);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setAuthError(json.error || "Invalid passcode");
      } else {
        setAuthed(true);
        setPasscode("");
      }
    } catch {
      setAuthError("Could not connect to server.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthed(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      if (res.status === 401) {
        setAuthed(false);
        showToast("err", "Session expired. Please sign in again.");
        return;
      }
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || "Save failed");
      }
      const saved = (await res.json()) as PortfolioData;
      setDraft(saved);
      setLiveData(saved);
      setDirty(false);
      showToast("ok", "All changes saved live to your portfolio!");
    } catch (err) {
      showToast(
        "err",
        err instanceof Error ? err.message : "Failed to save changes. Please retry."
      );
    } finally {
      setSaving(false);
    }
  };

  const uploadImage = async (
    file: File,
    key: string,
    onDone: (url: string) => void
  ) => {
    setUploadingKey(key);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok || !json.url) {
        showToast("err", json.error || "Image upload failed");
        return;
      }
      onDone(json.url);
      showToast("ok", "Image uploaded! Remember to click Save Changes.");
    } catch {
      showToast("err", "Upload failed");
    } finally {
      setUploadingKey(null);
    }
  };

  if (!authed) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-2xl border border-accent/25 bg-white p-8 shadow-xl dark:bg-zinc-900"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Portfolio Admin</h1>
              <p className="text-xs text-muted-foreground">
                Sign in to manage projects, skills, experience &amp; effects
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Admin Passcode
              </label>
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter passcode"
                className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
            </div>

            {authError && (
              <p className="text-xs font-semibold text-red-500">{authError}</p>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full cursor-pointer rounded-lg bg-accent py-2.5 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-60"
            >
              {authBusy ? "Signing in..." : "Unlock Admin Panel"}
            </button>
          </form>

          <p className="mt-5 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
            Default local passcode: <code className="font-mono font-semibold text-foreground">suman123</code>.
            Override anytime by setting <code className="font-mono">ADMIN_PASSWORD</code> in <code className="font-mono">.env.local</code>.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="px-4 py-8 sm:px-10 md:px-16">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Sticky Top Admin Header */}
        <div className="sticky top-[88px] z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/25 bg-background/90 p-4 shadow-md backdrop-blur-md">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" />
              <h1 className="text-lg font-bold text-foreground sm:text-xl">
                Portfolio Control Panel
              </h1>
              {dirty && (
                <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  Unsaved
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Edit anything below without touching code — click Save Changes to publish live.
            </p>
            {storageStatus && (
              <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                <span
                  className={`rounded-full px-2 py-0.5 ${
                    storageStatus.database === "redis"
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : storageStatus.isVercel
                      ? "bg-red-500/15 text-red-600 dark:text-red-400"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  DB:{" "}
                  {storageStatus.database === "redis"
                    ? "Upstash Redis Connected"
                    : storageStatus.isVercel
                    ? "Connect Upstash Redis"
                    : "Local JSON"}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 ${
                    storageStatus.blob === "vercel-blob"
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : storageStatus.isVercel
                      ? "bg-red-500/15 text-red-600 dark:text-red-400"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  Images:{" "}
                  {storageStatus.blob === "vercel-blob"
                    ? "Vercel Blob Connected"
                    : storageStatus.isVercel
                    ? "Connect Vercel Blob"
                    : "Local Uploads"}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground transition hover:border-accent hover:text-accent"
            >
              View Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-background shadow-sm transition hover:opacity-90 disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Lock admin"
              className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-border p-2 text-muted-foreground transition hover:border-red-400 hover:text-red-500"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Toast Feedback */}
        {toast && (
          <div
            className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
              toast.kind === "ok"
                ? "border-accent/40 bg-accent/10 text-accent"
                : "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400"
            }`}
          >
            {toast.kind === "ok" && <Check className="h-4 w-4" />}
            {toast.text}
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "bg-accent text-background shadow-sm"
                    : "border border-border bg-white text-foreground hover:border-accent hover:text-accent dark:bg-zinc-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </div>

        {/* ================= PROJECTS TAB ================= */}
        {tab === "projects" && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  Projects &amp; Priority Order ({draft.projects.length})
                </h2>
                <p className="text-xs text-muted-foreground">
                  Use ▲ / ▼ to prioritize which project appears as #1, #2, #3 on your Home page.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateDraft((prev) => ({
                    ...prev,
                    projects: [
                      {
                        id: makeId("proj"),
                        title: "New Project",
                        subtitle: "Short project tagline",
                        category: "ML Systems",
                        tags: ["Python"],
                        description: "Brief summary of your project.",
                        highlights: ["Key achievement or technical metric"],
                        metrics: [{ label: "Metric", value: "Value" }],
                        repoUrl: "",
                        referenceImage: "",
                        mockupType: "image",
                      },
                      ...prev.projects,
                    ],
                  }))
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-background hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                Add Project
              </button>
            </div>

            {draft.projects.map((proj, idx) => (
              <div
                key={proj.id}
                className="space-y-4 rounded-2xl border border-border bg-white p-5 shadow-sm dark:bg-zinc-900"
              >
                {/* Card Toolbar with Priority Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-xs font-bold text-background">
                      {idx + 1}
                    </span>
                    <span className="font-bold text-foreground">
                      {proj.title || "Untitled Project"}
                    </span>
                    <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                      Priority #{idx + 1}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          projects: moveItem(p.projects, idx, idx - 1),
                        }))
                      }
                      title="Move up (higher priority)"
                      className="cursor-pointer rounded-lg border border-border p-1.5 hover:border-accent hover:text-accent disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.projects.length - 1}
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          projects: moveItem(p.projects, idx, idx + 1),
                        }))
                      }
                      title="Move down (lower priority)"
                      className="cursor-pointer rounded-lg border border-border p-1.5 hover:border-accent hover:text-accent disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          projects: p.projects.filter((_, i) => i !== idx),
                        }))
                      }
                      title="Delete project"
                      className="cursor-pointer rounded-lg border border-border p-1.5 text-muted-foreground hover:border-red-400 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Fields Grid */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  {/* Reference Photo Upload Column */}
                  <div className="space-y-2 md:col-span-4">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Reference Photo
                    </label>
                    <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-dashed border-accent/40 bg-muted">
                      {proj.referenceImage ? (
                        <Image
                          src={proj.referenceImage}
                          alt={proj.title}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-1 p-3 text-center text-xs text-muted-foreground">
                          <ImagePlus className="h-6 w-6 text-accent" />
                          <span>Upload screenshot or cover photo</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-accent/10 px-3 py-2 text-xs font-semibold text-accent hover:bg-accent/20">
                        <ImagePlus className="h-3.5 w-3.5" />
                        {uploadingKey === proj.id ? "Uploading..." : "Upload Image"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e: ChangeEvent<HTMLInputElement>) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            uploadImage(f, proj.id, (url) => {
                              updateDraft((p) => {
                                const projects = [...p.projects];
                                projects[idx] = {
                                  ...projects[idx],
                                  referenceImage: url,
                                };
                                return { ...p, projects };
                              });
                            });
                          }}
                        />
                      </label>
                      {proj.referenceImage && (
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((p) => {
                              const projects = [...p.projects];
                              projects[idx] = {
                                ...projects[idx],
                                referenceImage: "",
                              };
                              return { ...p, projects };
                            })
                          }
                          className="cursor-pointer rounded-lg border border-border px-2.5 py-2 text-xs text-muted-foreground hover:text-red-500"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={proj.referenceImage || ""}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const projects = [...p.projects];
                          projects[idx] = {
                            ...projects[idx],
                            referenceImage: e.target.value,
                          };
                          return { ...p, projects };
                        })
                      }
                      placeholder="Or paste image URL..."
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-accent"
                    />
                  </div>

                  {/* Metadata Column */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-8">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-muted-foreground">Title</label>
                      <input
                        value={proj.title}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const projects = [...p.projects];
                            projects[idx] = { ...projects[idx], title: e.target.value };
                            return { ...p, projects };
                          })
                        }
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-muted-foreground">Category</label>
                      <select
                        value={proj.category}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const projects = [...p.projects];
                            projects[idx] = {
                              ...projects[idx],
                              category: e.target.value as ProjectItem["category"],
                            };
                            return { ...p, projects };
                          })
                        }
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                      >
                        <option value="ML Systems">ML Systems</option>
                        <option value="NLP">NLP</option>
                        <option value="Analytics">Analytics</option>
                        <option value="Web App">Web App</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-muted-foreground">Subtitle</label>
                      <input
                        value={proj.subtitle}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const projects = [...p.projects];
                            projects[idx] = { ...projects[idx], subtitle: e.target.value };
                            return { ...p, projects };
                          })
                        }
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-muted-foreground">
                        Tags (comma-separated)
                      </label>
                      <input
                        value={proj.tags.join(", ")}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const projects = [...p.projects];
                            projects[idx] = {
                              ...projects[idx],
                              tags: e.target.value
                                .split(",")
                                .map((t) => t.trim())
                                .filter(Boolean),
                            };
                            return { ...p, projects };
                          })
                        }
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-muted-foreground">GitHub / Repo URL</label>
                      <input
                        value={proj.repoUrl || ""}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const projects = [...p.projects];
                            projects[idx] = { ...projects[idx], repoUrl: e.target.value };
                            return { ...p, projects };
                          })
                        }
                        placeholder="https://github.com/..."
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-muted-foreground">Live Demo URL</label>
                      <input
                        value={proj.liveUrl || ""}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const projects = [...p.projects];
                            projects[idx] = { ...projects[idx], liveUrl: e.target.value };
                            return { ...p, projects };
                          })
                        }
                        placeholder="https://..."
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-muted-foreground">
                        Bullet Highlights (one per line)
                      </label>
                      <textarea
                        rows={3}
                        value={proj.highlights.join("\n")}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const projects = [...p.projects];
                            projects[idx] = {
                              ...projects[idx],
                              highlights: e.target.value.split("\n"),
                            };
                            return { ...p, projects };
                          })
                        }
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs leading-relaxed outline-none focus:border-accent"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-muted-foreground">
                        Metrics (format: Label:Value, separated by commas)
                      </label>
                      <input
                        value={proj.metrics.map((m) => `${m.label}:${m.value}`).join(", ")}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const projects = [...p.projects];
                            projects[idx] = {
                              ...projects[idx],
                              metrics: e.target.value
                                .split(",")
                                .map((pair) => {
                                  const [l, ...rest] = pair.split(":");
                                  return {
                                    label: (l || "").trim(),
                                    value: rest.join(":").trim(),
                                  };
                                })
                                .filter((m) => m.label),
                            };
                            return { ...p, projects };
                          })
                        }
                        placeholder="Accuracy:90%, Latency:<1.2 ms"
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-accent"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* ================= SKILLS TAB ================= */}
        {tab === "skills" && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-foreground">Skills &amp; Categories</h2>
                <p className="text-xs text-muted-foreground">
                  Add new categories, upload custom logos, or pick vector icons.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateDraft((p) => ({
                    ...p,
                    skills: [
                      ...p.skills,
                      { id: makeId("cat"), category: "New Category", items: [] },
                    ],
                  }))
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-background hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                Add Category
              </button>
            </div>

            {draft.skills.map((group, gi) => (
              <div
                key={group.id}
                className="space-y-4 rounded-2xl border border-border bg-white p-5 shadow-sm dark:bg-zinc-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                  <input
                    value={group.category}
                    onChange={(e) =>
                      updateDraft((p) => {
                        const skills = [...p.skills];
                        skills[gi] = { ...skills[gi], category: e.target.value };
                        return { ...p, skills };
                      })
                    }
                    className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-bold text-accent outline-none focus:border-accent"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((p) => {
                          const skills = [...p.skills];
                          skills[gi] = {
                            ...skills[gi],
                            items: [
                              ...skills[gi].items,
                              {
                                id: makeId("sk"),
                                name: "New Skill",
                                color: "#1F8A93",
                                lucideIcon: "feature",
                              },
                            ],
                          };
                          return { ...p, skills };
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent hover:bg-accent/20"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Skill
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          skills: p.skills.filter((_, i) => i !== gi),
                        }))
                      }
                      className="cursor-pointer rounded-lg border border-border p-1.5 text-muted-foreground hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {group.items.map((skill, si) => (
                    <div
                      key={skill.id}
                      className="flex flex-col gap-2 rounded-xl border border-border bg-background p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-white p-1">
                            {skill.icon ? (
                              <Image
                                src={skill.icon}
                                alt={skill.name}
                                width={24}
                                height={24}
                                unoptimized
                                className="h-full w-full object-contain"
                              />
                            ) : (
                              <span
                                className="h-4 w-4 rounded-full"
                                style={{ background: skill.color }}
                              />
                            )}
                          </div>
                          <input
                            value={skill.name}
                            onChange={(e) =>
                              updateDraft((p) => {
                                const skills = [...p.skills];
                                const items = [...skills[gi].items];
                                items[si] = { ...items[si], name: e.target.value };
                                skills[gi] = { ...skills[gi], items };
                                return { ...p, skills };
                              })
                            }
                            className="w-full min-w-0 rounded border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold outline-none focus:border-accent"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((p) => {
                              const skills = [...p.skills];
                              skills[gi] = {
                                ...skills[gi],
                                items: skills[gi].items.filter((_, i) => i !== si),
                              };
                              return { ...p, skills };
                            })
                          }
                          className="cursor-pointer text-muted-foreground hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 text-xs">
                        <label className="cursor-pointer rounded border border-border px-2 py-1 font-medium text-accent hover:border-accent">
                          {uploadingKey === skill.id ? "..." : "Upload Icon"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              uploadImage(f, skill.id, (url) => {
                                updateDraft((p) => {
                                  const skills = [...p.skills];
                                  const items = [...skills[gi].items];
                                  items[si] = { ...items[si], icon: url };
                                  skills[gi] = { ...skills[gi], items };
                                  return { ...p, skills };
                                });
                              });
                            }}
                          />
                        </label>

                        {!skill.icon && (
                          <select
                            value={skill.lucideIcon || "feature"}
                            onChange={(e) =>
                              updateDraft((p) => {
                                const skills = [...p.skills];
                                const items = [...skills[gi].items];
                                items[si] = {
                                  ...items[si],
                                  lucideIcon: e.target.value as SkillItem["lucideIcon"],
                                };
                                skills[gi] = { ...skills[gi], items };
                                return { ...p, skills };
                              })
                            }
                            className="flex-1 rounded border border-border bg-background px-1.5 py-1 text-xs outline-none"
                          >
                            {LUCIDE_ICON_OPTIONS.map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                        )}

                        <input
                          type="color"
                          value={skill.color}
                          onChange={(e) =>
                            updateDraft((p) => {
                              const skills = [...p.skills];
                              const items = [...skills[gi].items];
                              items[si] = { ...items[si], color: e.target.value };
                              skills[gi] = { ...skills[gi], items };
                              return { ...p, skills };
                            })
                          }
                          className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* ================= EXPERIENCE TAB ================= */}
        {tab === "experience" && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  Experience ({draft.experience.length})
                </h2>
                <p className="text-xs text-muted-foreground">
                  Add internships, jobs, or freelance roles shown on your About timeline.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateDraft((p) => ({
                    ...p,
                    experience: [
                      {
                        id: makeId("exp"),
                        company: "Company Name",
                        role: "Role Title",
                        period: "2026 – Present",
                        location: "Remote / India",
                        highlights: ["Describe your impact here."],
                      },
                      ...p.experience,
                    ],
                  }))
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-background hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                Add Experience
              </button>
            </div>

            {draft.experience.map((exp, idx) => (
              <div
                key={exp.id}
                className="space-y-4 rounded-2xl border border-border bg-white p-5 shadow-sm dark:bg-zinc-900"
              >
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <span className="font-bold text-foreground">
                    {exp.role} — <span className="text-accent">{exp.company}</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          experience: moveItem(p.experience, idx, idx - 1),
                        }))
                      }
                      className="cursor-pointer rounded-lg border border-border p-1.5 disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.experience.length - 1}
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          experience: moveItem(p.experience, idx, idx + 1),
                        }))
                      }
                      className="cursor-pointer rounded-lg border border-border p-1.5 disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          experience: p.experience.filter((_, i) => i !== idx),
                        }))
                      }
                      className="cursor-pointer rounded-lg border border-border p-1.5 text-muted-foreground hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted-foreground">Company</label>
                    <input
                      value={exp.company}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const experience = [...p.experience];
                          experience[idx] = { ...experience[idx], company: e.target.value };
                          return { ...p, experience };
                        })
                      }
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted-foreground">Role</label>
                    <input
                      value={exp.role}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const experience = [...p.experience];
                          experience[idx] = { ...experience[idx], role: e.target.value };
                          return { ...p, experience };
                        })
                      }
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted-foreground">Period</label>
                    <input
                      value={exp.period}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const experience = [...p.experience];
                          experience[idx] = { ...experience[idx], period: e.target.value };
                          return { ...p, experience };
                        })
                      }
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted-foreground">Location</label>
                    <input
                      value={exp.location}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const experience = [...p.experience];
                          experience[idx] = { ...experience[idx], location: e.target.value };
                          return { ...p, experience };
                        })
                      }
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-muted-foreground">
                      Bullet Highlights (one per line)
                    </label>
                    <textarea
                      rows={4}
                      value={exp.highlights.join("\n")}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const experience = [...p.experience];
                          experience[idx] = {
                            ...experience[idx],
                            highlights: e.target.value.split("\n"),
                          };
                          return { ...p, experience };
                        })
                      }
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs leading-relaxed outline-none focus:border-accent"
                    />
                  </div>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* ================= PROFILE & HERO TAB ================= */}
        {tab === "profile" && (
          <section className="grid grid-cols-1 gap-6 rounded-2xl border border-border bg-white p-6 shadow-sm dark:bg-zinc-900 md:grid-cols-12">
            <div className="space-y-3 md:col-span-4">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Portrait / Logo Photo
              </label>
              <div className="relative aspect-[4/5] w-full max-w-[240px] overflow-hidden rounded-2xl border border-accent/25 bg-muted">
                <Image
                  src={draft.profile.portrait}
                  alt={draft.profile.name}
                  fill
                  unoptimized
                  className="object-cover object-top"
                />
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-accent/10 px-4 py-2 text-xs font-semibold text-accent hover:bg-accent/20">
                <ImagePlus className="h-4 w-4" />
                {uploadingKey === "portrait" ? "Uploading..." : "Upload New Photo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    uploadImage(f, "portrait", (url) => {
                      updateDraft((p) => ({
                        ...p,
                        profile: { ...p.profile, portrait: url },
                      }));
                    });
                  }}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-8">
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">Full Name</label>
                <input
                  value={draft.profile.name}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, profile: { ...p.profile, name: e.target.value } }))
                  }
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">Logo Short Name</label>
                <input
                  value={draft.profile.shortName}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, profile: { ...p.profile, shortName: e.target.value } }))
                  }
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">Role / Headline</label>
                <input
                  value={draft.profile.role}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, profile: { ...p.profile, role: e.target.value } }))
                  }
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">Hero Intro Sentence</label>
                <textarea
                  rows={2}
                  value={draft.profile.heroSummary}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      profile: { ...p.profile, heroSummary: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">
                  Hero Highlighted Skills (comma-separated)
                </label>
                <input
                  value={draft.profile.heroHighlights.join(", ")}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      profile: {
                        ...p.profile,
                        heroHighlights: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">About Page Full Bio</label>
                <textarea
                  rows={4}
                  value={draft.profile.summary}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, profile: { ...p.profile, summary: e.target.value } }))
                  }
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">Email</label>
                <input
                  value={draft.profile.email}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, profile: { ...p.profile, email: e.target.value } }))
                  }
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">Phone</label>
                <input
                  value={draft.profile.phone}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, profile: { ...p.profile, phone: e.target.value } }))
                  }
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">Location</label>
                <input
                  value={draft.profile.location}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, profile: { ...p.profile, location: e.target.value } }))
                  }
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">CGPA Badge</label>
                <input
                  value={draft.profile.cgpaBadge}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, profile: { ...p.profile, cgpaBadge: e.target.value } }))
                  }
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">GitHub URL</label>
                <input
                  value={draft.profile.github}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, profile: { ...p.profile, github: e.target.value } }))
                  }
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">LinkedIn URL</label>
                <input
                  value={draft.profile.linkedin}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, profile: { ...p.profile, linkedin: e.target.value } }))
                  }
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
                />
              </div>
            </div>
          </section>
        )}

        {/* ================= EDUCATION & CERTS TAB ================= */}
        {tab === "education" && (
          <section className="space-y-6">
            <div className="space-y-4 rounded-2xl border border-border bg-white p-5 shadow-sm dark:bg-zinc-900">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
                  <GraduationCap className="h-5 w-5 text-accent" />
                  Education
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((p) => ({
                      ...p,
                      education: [
                        ...p.education,
                        {
                          id: makeId("edu"),
                          institution: "Institution Name",
                          location: "City, Country",
                          period: "2023 – 2027",
                          degree: "Degree Title",
                          score: "CGPA / %",
                        },
                      ],
                    }))
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Education
                </button>
              </div>
              {draft.education.map((edu, idx) => (
                <div key={edu.id} className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-background p-4 sm:grid-cols-2">
                  <input
                    value={edu.institution}
                    onChange={(e) =>
                      updateDraft((p) => {
                        const education = [...p.education];
                        education[idx] = { ...education[idx], institution: e.target.value };
                        return { ...p, education };
                      })
                    }
                    placeholder="Institution"
                    className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:bg-zinc-900"
                  />
                  <input
                    value={edu.period}
                    onChange={(e) =>
                      updateDraft((p) => {
                        const education = [...p.education];
                        education[idx] = { ...education[idx], period: e.target.value };
                        return { ...p, education };
                      })
                    }
                    placeholder="Period"
                    className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:bg-zinc-900"
                  />
                  <input
                    value={edu.degree}
                    onChange={(e) =>
                      updateDraft((p) => {
                        const education = [...p.education];
                        education[idx] = { ...education[idx], degree: e.target.value };
                        return { ...p, education };
                      })
                    }
                    placeholder="Degree"
                    className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:bg-zinc-900 sm:col-span-2"
                  />
                  <input
                    value={edu.location}
                    onChange={(e) =>
                      updateDraft((p) => {
                        const education = [...p.education];
                        education[idx] = { ...education[idx], location: e.target.value };
                        return { ...p, education };
                      })
                    }
                    placeholder="Location"
                    className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:bg-zinc-900"
                  />
                  <div className="flex gap-2">
                    <input
                      value={edu.score}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const education = [...p.education];
                          education[idx] = { ...education[idx], score: e.target.value };
                          return { ...p, education };
                        })
                      }
                      placeholder="Score / CGPA"
                      className="flex-1 rounded-lg border border-border bg-white px-3 py-2 text-sm dark:bg-zinc-900"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          education: p.education.filter((_, i) => i !== idx),
                        }))
                      }
                      className="cursor-pointer rounded-lg border border-border px-2.5 text-muted-foreground hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 rounded-2xl border border-border bg-white p-5 shadow-sm dark:bg-zinc-900">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
                  <Award className="h-5 w-5 text-accent" />
                  Certifications
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((p) => ({
                      ...p,
                      certifications: [
                        ...p.certifications,
                        { id: makeId("cert"), title: "Certification Title", issuer: "Issuer" },
                      ],
                    }))
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Certificate
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {draft.certifications.map((cert, idx) => (
                  <div key={cert.id} className="flex items-center gap-2 rounded-xl border border-border bg-background p-3">
                    <div className="flex-1 space-y-2">
                      <input
                        value={cert.title}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const certifications = [...p.certifications];
                            certifications[idx] = { ...certifications[idx], title: e.target.value };
                            return { ...p, certifications };
                          })
                        }
                        className="w-full rounded border border-border bg-white px-2.5 py-1.5 text-sm font-medium dark:bg-zinc-900"
                      />
                      <input
                        value={cert.issuer}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const certifications = [...p.certifications];
                            certifications[idx] = { ...certifications[idx], issuer: e.target.value };
                            return { ...p, certifications };
                          })
                        }
                        className="w-full rounded border border-border bg-white px-2.5 py-1 text-xs text-muted-foreground dark:bg-zinc-900"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          certifications: p.certifications.filter((_, i) => i !== idx),
                        }))
                      }
                      className="cursor-pointer p-1.5 text-muted-foreground hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================= CURSOR & LIQUID APPEARANCE TAB ================= */}
        {tab === "appearance" && (
          <section className="space-y-6">
            <div className="rounded-2xl border border-accent/25 bg-accent/5 p-4 text-xs font-medium text-foreground">
              Live Preview Active — move your cursor around this page while picking options below, then click <strong>Save Changes</strong> to persist across your entire site!
            </div>

            {/* Cursor Design Picker */}
            <div className="space-y-3 rounded-2xl border border-border bg-white p-5 shadow-sm dark:bg-zinc-900">
              <h2 className="text-base font-bold text-foreground">Cursor Design</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {CURSOR_OPTIONS.map((opt) => {
                  const active = draft.appearance.cursorStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateAppearance({ cursorStyle: opt.id })}
                      className={`cursor-pointer rounded-xl border p-4 text-left transition ${
                        active
                          ? "border-accent bg-accent/10 ring-1 ring-accent"
                          : "border-border hover:border-accent/60"
                      }`}
                    >
                      <div className="text-sm font-bold text-foreground">{opt.title}</div>
                      <div className="mt-1 text-xs text-muted-foreground">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>

              <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-muted-foreground">
                <input
                  type="checkbox"
                  checked={draft.appearance.showCursorOnlyOnHover}
                  onChange={(e) =>
                    updateAppearance({ showCursorOnlyOnHover: e.target.checked })
                  }
                  className="accent-accent"
                />
                Show custom cursor ring only when hovering buttons &amp; links
              </label>
            </div>

            {/* Background Liquid / Light Effect Picker */}
            <div className="space-y-4 rounded-2xl border border-border bg-white p-5 shadow-sm dark:bg-zinc-900">
              <h2 className="text-base font-bold text-foreground">
                Background Light / Liquid Effect
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {BG_OPTIONS.map((opt) => {
                  const active = draft.appearance.backgroundEffect === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateAppearance({ backgroundEffect: opt.id })}
                      className={`cursor-pointer rounded-xl border p-4 text-left transition ${
                        active
                          ? "border-accent bg-accent/10 ring-1 ring-accent"
                          : "border-border hover:border-accent/60"
                      }`}
                    >
                      <div className="text-sm font-bold text-foreground">{opt.title}</div>
                      <div className="mt-1 text-xs text-muted-foreground">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-5 pt-2 sm:grid-cols-2">
                <div>
                  <div className="mb-1 flex justify-between text-xs font-semibold">
                    <span>Glow / Liquid Intensity</span>
                    <span className="font-mono text-accent">
                      {Math.round(draft.appearance.effectIntensity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.3"
                    max="1.8"
                    step="0.05"
                    value={draft.appearance.effectIntensity}
                    onChange={(e) =>
                      updateAppearance({ effectIntensity: Number(e.target.value) })
                    }
                    className="w-full accent-accent"
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs font-semibold">
                    <span>Liquid / Torch Size</span>
                    <span className="font-mono text-accent">
                      {Math.round(draft.appearance.effectSize * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.6"
                    max="1.6"
                    step="0.05"
                    value={draft.appearance.effectSize}
                    onChange={(e) =>
                      updateAppearance({ effectSize: Number(e.target.value) })
                    }
                    className="w-full accent-accent"
                  />
                </div>
              </div>
            </div>

            {/* Accent Color Picker */}
            <div className="space-y-3 rounded-2xl border border-border bg-white p-5 shadow-sm dark:bg-zinc-900">
              <h2 className="text-base font-bold text-foreground">Signature Accent Color</h2>
              <div className="flex flex-wrap items-center gap-3">
                {ACCENT_PRESETS.map((c) => {
                  const active =
                    draft.appearance.accentHex.toLowerCase() === c.hex.toLowerCase();
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => updateAppearance({ accentHex: c.hex })}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        active ? "border-foreground ring-2 ring-accent/40" : "border-border"
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                    </button>
                  );
                })}

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-3 py-1.5 text-xs font-semibold">
                  <input
                    type="color"
                    value={draft.appearance.accentHex}
                    onChange={(e) => updateAppearance({ accentHex: e.target.value })}
                    className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent"
                  />
                  Custom ({draft.appearance.accentHex})
                </label>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
