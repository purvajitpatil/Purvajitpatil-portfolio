export const profile = {
  name: "Purvajit Suresh Patil",
  shortName: "Purvajit Patil",
  roles: ["Software developer", "AI & web technology"],
  headline: "I build software that shows its work.",
  tagline: "Software that shows its work.",
  intro: "I'm an IT engineering student who enjoys building software, experimenting with AI and solving practical engineering problems.",
  location: "Based in India",
  status: "Engineering student, open to internships",
  email: "poorvjeet01@gmail.com",
  resume: "/Purvajit-Patil-Resume.pdf",
} as const;

export const socials = [
  { label: "GitHub", href: "https://github.com/purvajitpatil" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/purvajit-patil-2100b3241/" },
  { label: "LeetCode", href: "https://leetcode.com/poorvjeet01" },
  { label: "GeeksforGeeks", href: "https://auth.geeksforgeeks.org/user/poorvjeet01" },
] as const;

export const about = [
  "Most of my projects deal with the same question: how can somebody check what the software says? WeatherGPT removes a number that no source gave. TERVI tests its engine on random prices. UE-Trust shows the reasons for a score.",
  "I'm looking for an internship in backend, ML infrastructure or applied AI.",
] as const;

/** What a reader can check, next to the words above. */
export const facts = [
  { label: "Studying", text: "Information Technology, University of Mumbai, 2024 to 2028" },
  { label: "Built", text: "Four main projects, six smaller ones, all with public code" },
  { label: "Merged", text: "A documentation fix in MNE-Python, December 2026" },
] as const;

export type Entry = {
  title: string;
  /** Page of a project on this site, or an address outside. */
  href?: string;
  note?: string; text: string;
  stack?: string;
  links?: readonly { label: string; href: string }[];
};

/** What public/Purvajit-Patil-Resume.pdf says, in the same order. The last part is from the GitHub profile. */
export const resume: { label: string; entries?: Entry[]; skills?: { name: string; text: string }[] }[] = [
  {
    label: "Education",
    entries: [
      { title: "B.E. in Information Technology", note: "2024 to 2028 (expected)", text: "Bharati Vidyapeeth College of Engineering, Navi Mumbai. University of Mumbai. CGPA 7.81/10." },
    ],
  },
  {
    label: "Projects",
    entries: [
      {
        title: "WeatherGPT", href: "/projects/weathergpt", note: "August to December 2026",
        text: "An LLM agent that plans tasks and calls 25+ tools to answer weather questions in 8 languages. It asks for approval before it creates an alert, and a check drops any sentence with a number that no tool returned. 230+ automated tests.",
        stack: "Python, LangGraph, FastAPI, TypeScript, PostgreSQL",
      },
      {
        title: "Document Copilot", href: "/projects/document-copilot", note: "October 2026",
        text: "A RAG pipeline over SEC filings: semantic search on pgvector plus full-text search, merged with reciprocal rank fusion. An agent gives structured, cited answers, and a validator checks the citations and fails closed. 100+ backend tests.",
        stack: "Python, FastAPI, pgvector, Pydantic AI, SQLAlchemy, React",
      },
      {
        title: "Velora AI", href: "/projects/velora-ai", note: "July 2026",
        text: "A five-step document workflow that extracts fields, classifies, summarises, prioritises and suggests a next action. Shared workspaces with member roles, JWT login, rate limits and an audit log.",
        stack: "Python, FastAPI, OpenAI API, SQLAlchemy, Next.js",
      },
      {
        title: "AI Resume Evaluator", href: "https://github.com/purvajitpatil/Ai_Engineer_Purvajit", note: "July 2026",
        text: "A three-stage LLM pipeline that turns a job description and resumes into validated Pydantic models, then scores and ranks each candidate with reasons.",
        stack: "Python, Groq, LLaMA 3.3 70B, Pydantic",
      },
      {
        title: "TERVI", href: "/projects/tervi", note: "December 2026",
        text: "An AI copilot for a simulated trading platform that rejects replies with ungrounded numbers and falls back to a rule-based answer.",
        stack: "Python, FastAPI, Node.js, TypeScript, MongoDB, Redis",
      },
    ],
  },
  {
    label: "Open source",
    entries: [
      {
        title: "MNE-Python, contributor", note: "December 2026",
        text: "A documentation example fix for the neuroscience library, merged after maintainer review. A sensor-highlighting fix for its dipole-fitting GUI, with updated tests, is under review.",
        links: [
          { label: "Pull request 14700, merged", href: "https://github.com/mne-tools/mne-python/pull/14700" },
          { label: "Pull request 14722, under review", href: "https://github.com/mne-tools/mne-python/pull/14722" },
        ],
      },
    ],
  },
  {
    label: "Skills",
    skills: [
      { name: "LLMs and agents", text: "LangGraph, Pydantic AI, RAG, tool calling, prompting, structured outputs, grounding checks, OpenAI API, Groq" },
      { name: "Search and ranking", text: "Embeddings, semantic search, pgvector, PostgreSQL full-text search, reciprocal rank fusion" },
      { name: "Backend", text: "Python, FastAPI, SQL, PostgreSQL, SQLAlchemy, Alembic, Redis, REST APIs, TypeScript, Node.js" },
      { name: "Tools", text: "Docker, GitHub Actions, pytest, Git, Linux, Vercel" },
    ],
  },
  {
    label: "Achievements",
    entries: [
      { title: "JPMorgan Chase Advanced Software Engineering", text: "Job simulation on Forage, completed." },
      { title: "96 percentile in MHT-CET", text: "JSW Udaan Scholarship recipient." },
    ],
  },
  {
    label: "Looking for",
    entries: [{ title: "Research and software internships", note: "Open now", text: "ML infrastructure, backend and applied AI." }],
  },
];
