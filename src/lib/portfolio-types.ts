export interface SkillItem {
  id: string;
  name: string;
  color: string;
  icon?: string;
  lucideIcon?:
    | "nlp"
    | "logistic"
    | "quantile"
    | "classification"
    | "clustering"
    | "eda"
    | "feature"
    | "stats"
    | "ab";
  darkInvert?: boolean;
  darkPad?: boolean;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: SkillItem[];
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: "ML Systems" | "NLP" | "Analytics" | "Web App" | "Other";
  tags: string[];
  description: string;
  highlights: string[];
  metrics: ProjectMetric[];
  repoUrl?: string;
  liveUrl?: string;
  repoLabel?: string;
  referenceImage?: string;
  mockupType: "raileta" | "nlp" | "spotify" | "image";
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  highlights: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  location: string;
  period: string;
  degree: string;
  score: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
}

export interface ProfileData {
  name: string;
  shortName: string;
  role: string;
  heroSummary: string;
  heroHighlights: string[];
  location: string;
  phone: string;
  email: string;
  linkedin: string;
  linkedinLabel: string;
  github: string;
  githubLabel: string;
  portrait: string;
  summary: string;
  degreeBadge: string;
  cgpaBadge: string;
}

export type CursorStyle = "default" | "ring" | "dot" | "spotlight";
export type BackgroundEffect = "liquid" | "torchlight" | "aurora" | "none";

export interface AppearanceSettings {
  accentHex: string;
  cursorStyle: CursorStyle;
  backgroundEffect: BackgroundEffect;
  effectIntensity: number; // 0.3 to 1.8
  effectSize: number; // 0.6 to 1.6
  showCursorOnlyOnHover: boolean;
}

export interface PortfolioData {
  profile: ProfileData;
  skills: SkillGroup[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  appearance: AppearanceSettings;
  updatedAt: string;
}
