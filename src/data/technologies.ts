export type Technology = { name: string; note: string; usedIn: string[] };
export type TechnologyGroup = { name: string; items: Technology[] };

/* Notes say where a tool was used, not how well. usedIn holds project slugs, checked against each repository. */
export const technologies: TechnologyGroup[] = [
  {
    name: "Frontend",
    items: [
      { name: "React", note: "Interfaces that stay clear while the data behind them keeps changing.", usedIn: ["weathergpt", "tervi", "smart-resort-360", "rideup"] },
      { name: "JavaScript", note: "In every web project, with TypeScript added in the larger ones.", usedIn: ["rideup", "tdc-matchmaker"] },
      { name: "TypeScript", note: "Types for anything that has to survive a second month.", usedIn: ["weathergpt", "tervi", "smart-resort-360", "document-copilot"] },
      { name: "HTML", note: "Semantic structure first, so pages work with a keyboard and a screen reader.", usedIn: ["weathergpt", "proresumebuilder"] },
      { name: "CSS", note: "Hand-written CSS and Tailwind CSS, this site included.", usedIn: ["weathergpt", "smart-resort-360", "proresumebuilder"] },
    ],
  },
  {
    name: "Backend",
    items: [
      { name: "Node.js", note: "Servers that validate what comes in and explain what went wrong.", usedIn: ["weathergpt", "rideup", "tervi"] },
      { name: "Express.js", note: "APIs with JWT, rate limits and live sockets.", usedIn: ["weathergpt", "rideup", "tervi"] },
      { name: "REST APIs", note: "Smart Resort 360 alone exposes 63 endpoints.", usedIn: ["smart-resort-360", "weathergpt", "document-copilot"] },
    ],
  },
  {
    name: "Database",
    items: [
      { name: "MongoDB", note: "RideUp accepts a ride in one atomic update, so only one driver can win.", usedIn: ["rideup", "tervi"] },
      { name: "PostgreSQL", note: "Relational models where history and permissions matter.", usedIn: ["weathergpt", "document-copilot", "velora-ai", "pier-studio"] },
    ],
  },
  {
    name: "Programming",
    items: [
      { name: "Python", note: "Scoring engines, quantitative research and document workflows.", usedIn: ["tervi", "ue-trust", "smart-resort-360", "document-copilot"] },
      { name: "Java", note: "The Spring Boot backend of a hospital management system on GitHub.", usedIn: [] },
      { name: "C++", note: "The Prometheus traffic exporter in UE-Trust.", usedIn: ["ue-trust"] },
    ],
  },
  {
    name: "AI",
    items: [
      { name: "LLM integrations", note: "Assistants, document workflows and drafting. In WeatherGPT and TERVI, code checks the numbers a model writes.", usedIn: ["weathergpt", "document-copilot", "tervi", "velora-ai"] },
      { name: "AI / ML exploration", note: "XGBoost, Random Forest and Isolation Forest, tested on data the models never saw.", usedIn: ["ue-trust", "weathergpt"] },
    ],
  },
  {
    name: "Tools",
    items: [
      { name: "Git", note: "Every project on this page has its history in public.", usedIn: ["weathergpt", "tervi", "ue-trust"] },
      { name: "Docker", note: "Setups that start several services with one command.", usedIn: ["tervi", "smart-resort-360", "pier-studio"] },
    ],
  },
];

export const tools = [
  { name: "Claude Code", icon: "terminal", role: "Pair programming", text: "Plans, writes and reviews next to me in the terminal. The commits we make together are public." },
  { name: "GitHub", icon: "branch", role: "Source and checks", text: "Every project on this page is public here, and the larger ones run their tests in Actions." },
  { name: "VS Code", icon: "editor", role: "Daily editor", text: "Where most of the reading, debugging and small decisions happen." },
] as const;
