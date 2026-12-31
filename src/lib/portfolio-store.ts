import fs from "node:fs/promises";
import path from "node:path";
import { Redis } from "@upstash/redis";
import { DEFAULT_PORTFOLIO_DATA } from "./default-portfolio";
import type { PortfolioData } from "./portfolio-types";

const DATA_DIR = path.join(process.cwd(), "src", "data");
const DATA_FILE = path.join(DATA_DIR, "portfolio-data.json");
const REDIS_KEY = "portfolio:data:v1";

function getRedisCredentials(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (url && token) return { url, token };
  return null;
}

function getRedisClient(): Redis | null {
  const creds = getRedisCredentials();
  if (!creds) return null;
  return new Redis({ url: creds.url, token: creds.token });
}

export interface StorageStatus {
  database: "redis" | "local";
  blob: "vercel-blob" | "local";
  isVercel: boolean;
}

export function getStorageStatus(): StorageStatus {
  return {
    database: getRedisCredentials() ? "redis" : "local",
    blob: process.env.BLOB_READ_WRITE_TOKEN ? "vercel-blob" : "local",
    isVercel: Boolean(process.env.VERCEL),
  };
}

function normalizePortfolio(
  parsed: Partial<PortfolioData> | null | undefined
): PortfolioData {
  if (!parsed || typeof parsed !== "object") return DEFAULT_PORTFOLIO_DATA;
  return {
    ...DEFAULT_PORTFOLIO_DATA,
    ...parsed,
    profile: {
      ...DEFAULT_PORTFOLIO_DATA.profile,
      ...(parsed.profile ?? {}),
    },
    appearance: {
      ...DEFAULT_PORTFOLIO_DATA.appearance,
      ...(parsed.appearance ?? {}),
    },
    skills: Array.isArray(parsed.skills)
      ? parsed.skills
      : DEFAULT_PORTFOLIO_DATA.skills,
    experience: Array.isArray(parsed.experience)
      ? parsed.experience
      : DEFAULT_PORTFOLIO_DATA.experience,
    projects: Array.isArray(parsed.projects)
      ? parsed.projects
      : DEFAULT_PORTFOLIO_DATA.projects,
    education: Array.isArray(parsed.education)
      ? parsed.education
      : DEFAULT_PORTFOLIO_DATA.education,
    certifications: Array.isArray(parsed.certifications)
      ? parsed.certifications
      : DEFAULT_PORTFOLIO_DATA.certifications,
    updatedAt: parsed.updatedAt || new Date().toISOString(),
  };
}

async function readLocalSeed(): Promise<PortfolioData> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return normalizePortfolio(JSON.parse(raw) as Partial<PortfolioData>);
  } catch {
    return DEFAULT_PORTFOLIO_DATA;
  }
}

export async function getPortfolioData(): Promise<PortfolioData> {
  const redis = getRedisClient();

  if (redis) {
    try {
      const existing = await redis.get<PortfolioData>(REDIS_KEY);
      if (existing) {
        return normalizePortfolio(existing);
      }
      // First run on Redis: seed automatically from bundled portfolio-data.json
      const seed = await readLocalSeed();
      await redis.set(REDIS_KEY, seed);
      return seed;
    } catch (err) {
      console.error("Redis read error, falling back to bundled data:", err);
      return readLocalSeed();
    }
  }

  // Local dev mode: read/write src/data/portfolio-data.json
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return normalizePortfolio(JSON.parse(raw) as Partial<PortfolioData>);
  } catch {
    if (!process.env.VERCEL) {
      await savePortfolioData(DEFAULT_PORTFOLIO_DATA);
    }
    return DEFAULT_PORTFOLIO_DATA;
  }
}

export async function savePortfolioData(
  data: PortfolioData
): Promise<PortfolioData> {
  const nextData: PortfolioData = {
    ...normalizePortfolio(data),
    updatedAt: new Date().toISOString(),
  };

  const redis = getRedisClient();
  if (redis) {
    await redis.set(REDIS_KEY, nextData);
    return nextData;
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Upstash Redis is not connected yet. Connect Upstash Redis in Vercel → Storage and redeploy."
    );
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(nextData, null, 2), "utf-8");
  return nextData;
}
