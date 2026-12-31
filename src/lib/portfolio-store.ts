import fs from "node:fs/promises";
import path from "node:path";
import { DEFAULT_PORTFOLIO_DATA } from "./default-portfolio";
import type { PortfolioData } from "./portfolio-types";

const DATA_DIR = path.join(process.cwd(), "src", "data");
const DATA_FILE = path.join(DATA_DIR, "portfolio-data.json");

export async function getPortfolioData(): Promise<PortfolioData> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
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
  } catch {
    // Seed file automatically on first read
    await savePortfolioData(DEFAULT_PORTFOLIO_DATA);
    return DEFAULT_PORTFOLIO_DATA;
  }
}

export async function savePortfolioData(
  data: PortfolioData
): Promise<PortfolioData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const nextData: PortfolioData = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  await fs.writeFile(DATA_FILE, JSON.stringify(nextData, null, 2), "utf-8");
  return nextData;
}
