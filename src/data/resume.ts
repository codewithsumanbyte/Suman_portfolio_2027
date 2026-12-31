export interface SkillItem {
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
  category: string;
  items: SkillItem[];
}

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  category: "ML Systems" | "NLP" | "Analytics";
  tags: string[];
  description: string;
  highlights: string[];
  metrics: { label: string; value: string }[];
  repoUrl?: string;
  repoLabel?: string;
  mockupType: "raileta" | "nlp" | "spotify";
}

export const PROFILE = {
  name: "Suman Banerjee",
  shortName: "Suman",
  role: "Data Analyst & ML Engineer",
  location: "Kolkata, West Bengal, India",
  phone: "+91 8250083369",
  email: "banerjeesuman339@gmail.com",
  linkedin: "https://linkedin.com/in/myselfsuman",
  linkedinLabel: "linkedin.com/in/myselfsuman",
  github: "https://github.com/codewithsumanbyte",
  githubLabel: "github.com/codewithsumanbyte",
  portrait: "/images/suman-portrait.jpg",
  summary:
    "Analytical B.Tech (CSE AI & ML) student with hands-on experience in Python, SQL, statistical modeling, and machine learning through an internship and technical projects. Proven background in building high-throughput ML forecasting engines, automated NLP classification pipelines, and interactive BI dashboards to translate complex data into actionable operational insights.",
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: "Languages",
    items: [
      { name: "Python", icon: "/images/skills/python.svg", color: "#3776AB" },
      { name: "SQL", icon: "/images/skills/sql.svg", color: "#336791" },
      { name: "HTML", icon: "/images/skills/html.svg", color: "#E44F26" },
      { name: "CSS", icon: "/images/skills/css.svg", color: "#264DE4" },
      { name: "JavaScript", icon: "/images/skills/javascript.svg", color: "#CA8A04" },
    ],
  },
  {
    category: "Data & BI",
    items: [
      { name: "Power BI", icon: "/images/skills/powerbi.svg", color: "#D97706" },
      { name: "Tableau", icon: "/images/skills/tableau.svg", color: "#1F4E79" },
      { name: "Pandas", icon: "/images/skills/pandas.svg", color: "#150458", darkPad: true },
      { name: "NumPy", icon: "/images/skills/numpy.svg", color: "#0284C7" },
      { name: "Matplotlib", icon: "/images/skills/matplotlib.svg", color: "#11557C" },
      { name: "Seaborn", icon: "/images/skills/seaborn.svg", color: "#4C72B0" },
      { name: "MS Excel", icon: "/images/skills/excel.svg", color: "#217346" },
      { name: "Google Sheets", icon: "/images/skills/sheets.svg", color: "#0F9D58" },
      { name: "SQLite", icon: "/images/skills/sqlite.svg", color: "#003B57", darkPad: true },
    ],
  },
  {
    category: "ML & Analytics",
    items: [
      { name: "Scikit-learn", icon: "/images/skills/scikitlearn.svg", color: "#EA580C" },
      { name: "LightGBM", icon: "/images/skills/lightgbm.svg", color: "#0E7C61", darkPad: true },
      { name: "NLP (TF-IDF)", lucideIcon: "nlp", color: "#7C3AED" },
      { name: "Logistic Regression", lucideIcon: "logistic", color: "#0891B2" },
      { name: "Quantile Regression", lucideIcon: "quantile", color: "#1F8A93" },
      { name: "Classification", lucideIcon: "classification", color: "#4F46E5" },
      { name: "Clustering", lucideIcon: "clustering", color: "#9333EA" },
      { name: "EDA", lucideIcon: "eda", color: "#2563EB" },
      { name: "Feature Engineering", lucideIcon: "feature", color: "#0D9488" },
      { name: "Statistics & Probability", lucideIcon: "stats", color: "#475569" },
      { name: "A/B Testing", lucideIcon: "ab", color: "#BE123C" },
    ],
  },
  {
    category: "Tools & Frameworks",
    items: [
      { name: "FastAPI", icon: "/images/skills/fastapi.svg", color: "#009688" },
      { name: "Uvicorn", icon: "/images/skills/uvicorn.png", color: "#6366F1" },
      { name: "Git", icon: "/images/skills/git.svg", color: "#F05032" },
      { name: "GitHub", icon: "/images/skills/github.svg", color: "#181717", darkInvert: true },
      { name: "Jupyter Notebook", icon: "/images/skills/jupyter.svg", color: "#F37626" },
      { name: "REST APIs", icon: "/images/skills/restapi.svg", color: "#0284C7" },
      { name: "Streamlit", icon: "/images/skills/streamlit.svg", color: "#FF4B4B" },
    ],
  },
];

export const EXPERIENCE = [
  {
    company: "OWL AI",
    role: "Data Analyst Intern",
    period: "Jan 2026 – Mar 2026",
    location: "Remote / India",
    highlights: [
      "Cleaned and preprocessed large-scale streaming data using Python (Pandas, NumPy) and SQL, resolving missing values and structural inconsistencies to improve data quality.",
      "Analyzed the Spotify Global dataset across multi-regional dimensions to uncover macro trends in streaming velocity, track popularity, and genre performance.",
      "Designed and built interactive Power BI and Excel dashboards to visualize key metrics on top-performing artists and songs, delivering clear listening-trend insights to the team.",
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "raileta",
    number: "1.",
    title: "RailETA",
    subtitle: "Real-Time Dynamic Train ETA Forecasting System",
    category: "ML Systems",
    tags: ["Python", "LightGBM", "FastAPI", "SQLite", "Scikit-learn"],
    description:
      "Production-ready multi-quantile train arrival forecasting engine integrating static timetables, spatial network features, and live telemetry without GPU dependencies.",
    highlights: [
      "Engineered an end-to-end multi-quantile ETA forecasting engine using LightGBM (Pinball Loss at P10, P50, P90) across 11,113+ trains and 8,990+ stations, modeling non-linear delay propagation and timetable slack buffer absorption.",
      "Built a high-performance data processing pipeline with Pandas, NumPy, and an indexed SQLite database, integrating static railway timetables with spatial network features and telemetry feeds.",
      "Deployed a production-ready FastAPI REST backend and dynamic tracking dashboard, delivering <1.2 ms CPU inference latency and <35 ms end-to-end API response time without GPU dependencies.",
    ],
    metrics: [
      { label: "Trains", value: "11,113+" },
      { label: "Stations", value: "8,990+" },
      { label: "CPU Latency", value: "<1.2 ms" },
      { label: "API Time", value: "<35 ms" },
    ],
    repoUrl: "https://github.com/codewithsumanbyte/RailETA",
    repoLabel: "github.com/codewithsumanbyte/RailETA",
    mockupType: "raileta",
  },
  {
    id: "ticket-classifier",
    number: "2.",
    title: "Ticket Classifier",
    subtitle: "Customer Support Ticket Classification System",
    category: "NLP",
    tags: ["Python", "Scikit-learn", "NLP", "TF-IDF", "FastAPI", "Uvicorn"],
    description:
      "Automated end-to-end NLP routing system classifying customer tickets across five operational categories with calibrated confidence scoring and smart replies.",
    highlights: [
      "Built an end-to-end NLP customer ticket classification pipeline in Python to automate multi-class support routing across 5 categories (Billing, Cancellation, Product, Refund, Technical).",
      "Preprocessed customer text data and trained a Scikit-learn classification model using TF-IDF vectorization and Logistic Regression (L2 regularization), achieving 90.0% test accuracy and 90.8% macro precision.",
      "Deployed an interactive web application powered by FastAPI and Uvicorn, integrating real-time ticket categorization, calibrated confidence scoring, and automated smart response generation.",
    ],
    metrics: [
      { label: "Accuracy", value: "90.0%" },
      { label: "Macro Prec.", value: "90.8%" },
      { label: "Categories", value: "5" },
      { label: "Model", value: "L2 + TF-IDF" },
    ],
    repoUrl: "https://github.com/codewithsumanbyte/INNER_EYE_PROJECT",
    repoLabel: "github.com/codewithsumanbyte/INNER_EYE_PROJECT",
    mockupType: "nlp",
  },
  {
    id: "spotify-analytics",
    number: "3.",
    title: "Spotify Analytics",
    subtitle: "OWL AI Internship — Global Streaming Dashboards",
    category: "Analytics",
    tags: ["Power BI", "SQL", "Pandas", "NumPy", "Excel"],
    description:
      "Multi-regional streaming data analysis uncovering velocity trends, track popularity, and genre dynamics via interactive Power BI and Excel dashboards.",
    highlights: [
      "Cleaned and preprocessed large-scale streaming datasets using Python (Pandas, NumPy) and SQL, resolving missing values and structural inconsistencies.",
      "Analyzed the Spotify Global dataset across multi-regional dimensions to uncover macro trends in streaming velocity, track popularity, and genre performance.",
      "Designed and built interactive Power BI and Excel dashboards visualizing top-performing artists, tracks, and clear listening-trend insights.",
    ],
    metrics: [
      { label: "Dataset", value: "Spotify Global" },
      { label: "BI Tool", value: "Power BI" },
      { label: "Duration", value: "3 Months" },
      { label: "Company", value: "OWL AI" },
    ],
    mockupType: "spotify",
  },
];

export const EDUCATION = [
  {
    institution: "Meghnad Saha Institute of Technology",
    location: "Kolkata, India",
    period: "2023 – 2027",
    degree: "Bachelor of Technology in Computer Science and Engineering (AI & ML)",
    score: "CGPA: 7.5 / 10",
  },
];

export const CERTIFICATIONS = [
  {
    title: "Master Python",
    issuer: "Meta (Coursera)",
  },
  {
    title: "Data Analytics Foundations",
    issuer: "Google (Coursera)",
  },
  {
    title: "Introduction to Business Intelligence",
    issuer: "Infosys",
  },
];
