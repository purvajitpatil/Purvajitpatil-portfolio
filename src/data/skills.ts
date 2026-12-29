export type SkillNode = { name: string; note: string; x: number; y: number };
export type SkillCategory = { id: string; name: string; summary: string; x: number; y: number; skills: SkillNode[] };

/* x and y are percentages of the constellation. Notes say where a tool was used, not how well. */
export const skillCategories: SkillCategory[] = [
  {
    id: "frontend", name: "Frontend", x: 21, y: 27,
    summary: "Interfaces that stay clear on a phone, a laptop and a wide desktop.",
    skills: [
      { name: "React", note: "The interface of WeatherGPT, TERVI, Smart Resort 360 and RideUp.", x: 33, y: 12 },
      { name: "JavaScript", note: "Used across every web project, with TypeScript in the larger ones.", x: 19, y: 6 },
      { name: "HTML", note: "Semantic structure first, so pages work with a keyboard and a screen reader.", x: 6, y: 14 },
      { name: "CSS", note: "Hand-written CSS and Tailwind CSS, this site included.", x: 5, y: 32 },
      { name: "Responsive UI", note: "WeatherGPT and this portfolio work from small phones to wide screens.", x: 14, y: 46 },
    ],
  },
  {
    id: "backend", name: "Backend", x: 50, y: 19,
    summary: "APIs that validate what comes in and explain what went wrong.",
    skills: [
      { name: "Node.js", note: "Servers of WeatherGPT, RideUp and TERVI.", x: 44, y: 5 },
      { name: "Express.js", note: "REST APIs with JWT, rate limits and live sockets.", x: 60, y: 7 },
      { name: "REST APIs", note: "Smart Resort 360 exposes 63 endpoints; FastAPI serves the Python projects.", x: 48, y: 36 },
    ],
  },
  {
    id: "database", name: "Database", x: 79, y: 25,
    summary: "Data models that keep their promises when many people act at once.",
    skills: [
      { name: "MongoDB", note: "RideUp stores trips in it and accepts a ride in one atomic update.", x: 73, y: 9 },
      { name: "Database design", note: "Relational models in PostgreSQL for WeatherGPT, Velora AI and Smart Resort 360.", x: 90, y: 11 },
      { name: "PostgreSQL", note: "Also used for full-text and vector search in Document Copilot.", x: 94, y: 37 },
    ],
  },
  {
    id: "programming", name: "Programming", x: 20, y: 73,
    summary: "Languages picked for the job in front of them.",
    skills: [
      { name: "Python", note: "Scoring in UE-Trust, the quantitative engine in TERVI, the workflows in Velora AI.", x: 6, y: 63 },
      { name: "Java", note: "Spring Boot backend of a hospital management system.", x: 6, y: 83 },
      { name: "C++", note: "The Prometheus traffic exporter in UE-Trust.", x: 19, y: 93 },
      { name: "TypeScript", note: "WeatherGPT, TERVI, Smart Resort 360 and this site.", x: 33, y: 86 },
    ],
  },
  {
    id: "ai", name: "AI / Intelligence", x: 53, y: 65,
    summary: "Models that show their sources, and code that checks them.",
    skills: [
      { name: "LLM integrations", note: "LangGraph agents in WeatherGPT and Velora AI, with checked numbers and citations.", x: 40, y: 54 },
      { name: "AI / ML exploration", note: "XGBoost, Random Forest and Isolation Forest in UE-Trust; a public learning log.", x: 47, y: 86 },
      { name: "Data-driven applications", note: "Weather, markets and network signals turned into decisions people can read.", x: 66, y: 82 },
    ],
  },
  {
    id: "tools", name: "Tools", x: 82, y: 66,
    summary: "The bench everything is built on.",
    skills: [
      { name: "Git", note: "Every project has a public history.", x: 71, y: 54 },
      { name: "GitHub", note: "Code, reviews, and Actions running the tests on each push.", x: 95, y: 58 },
      { name: "VS Code", note: "The daily editor.", x: 93, y: 77 },
      { name: "Claude Code", note: "Pair programming with an AI agent, visible in the commit history.", x: 82, y: 90 },
      { name: "Docker", note: "One-command setups for TERVI, Velora AI and Pier Studio.", x: 74, y: 76 },
    ],
  },
];
