export const profile = {
  name: "Purvajit Suresh Patil",
  shortName: "Purvajit Patil",
  roles: ["Software developer", "AI & web technology"],
  headline: "Building intelligent digital experiences.",
  tagline: "Building intelligence. Designing the future.",
  intro: "I build digital experiences at the intersection of software engineering, intelligent systems and creative technology.",
  location: "Based in India",
  focus: "Software / AI / Product engineering",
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
  "I'm Purvajit, an engineering student and developer interested in building meaningful digital experiences.",
  "I enjoy exploring software engineering, AI and creative technology. I love turning ideas into functional applications and transforming complex concepts into intuitive products.",
  "My approach combines curiosity, experimentation and continuous learning.",
] as const;

/** What a reader can check, next to the words above. */
export const facts = [
  { label: "Studying", text: "Information Technology, University of Mumbai, 2024 to 2028" },
  { label: "Built", text: "Nine projects with public code, three of them live" },
  { label: "Merged", text: "A documentation fix in MNE-Python, December 2026" },
  { label: "Practice", text: "480+ problems on LeetCode, 650+ on GeeksforGeeks" },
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
        text: "An LLM agent that plans tasks and calls 25+ tools to answer weather questions in 8 languages. It asks for approval before it creates an alert, and a check drops any sentence with a number that no tool returned. 170+ unit and integration tests.",
        stack: "Python, LangGraph, FastAPI, TypeScript, PostgreSQL",
      },
      {
        title: "Document Copilot", href: "https://github.com/purvajitpatil/document-copilot", note: "October 2026",
        text: "A RAG pipeline over SEC filings: semantic search on pgvector plus full-text search, merged with reciprocal rank fusion. An agent gives structured, cited answers, and a validator checks the citations and fails closed. 100+ backend tests.",
        stack: "Python, FastAPI, pgvector, Pydantic AI, SQLAlchemy, React",
      },
      {
        title: "Smart Resort 360", href: "/projects/smart-resort-360", note: "September 2026",
        text: "A personalised recommender that ranks places on six weighted factors and stores the reason for each. It learns guest preferences from repeated requests, with confidence scores. 60+ API endpoints and 99 passing tests.",
        stack: "Python, FastAPI, SQLAlchemy, React, Docker",
      },
      {
        title: "TERVI", href: "/projects/tervi", note: "December 2026",
        text: "An AI copilot for a simulated trading platform that validates LLM output and falls back to a rule-based reply.",
        stack: "Python, FastAPI, Node.js, TypeScript, MongoDB, Redis",
      },
    ],
  },
  {
    label: "Open source",
    entries: [
      {
        title: "MNE-Python, contributor", note: "December 2026",
        text: "A documentation example fix for the neuroscience library, merged after maintainer review. A sensor-highlighting fix for its dipole-fitting GUI, submitted with updated tests.",
        links: [
          { label: "Pull request 14700, merged", href: "https://github.com/mne-tools/mne-python/pull/14700" },
          { label: "Pull request 14722, submitted", href: "https://github.com/mne-tools/mne-python/pull/14722" },
        ],
      },
    ],
  },
  {
    label: "Skills",
    skills: [
      { name: "LLMs and agents", text: "LangGraph, Pydantic AI, prompting, tool calling, structured outputs, RAG, grounding checks" },
      { name: "Search and ranking", text: "Semantic search, embeddings, pgvector, PostgreSQL full-text search, reciprocal rank fusion, scoring" },
      { name: "Backend", text: "Python, FastAPI, SQL, PostgreSQL, SQLAlchemy, Redis, REST APIs, TypeScript, Node.js" },
      { name: "Tools", text: "Docker, GitHub Actions, Git, Linux, Vercel" },
    ],
  },
  {
    label: "Looking for",
    entries: [{ title: "Research and software internships", note: "Open now", text: "ML infrastructure, backend and applied AI." }],
  },
];
