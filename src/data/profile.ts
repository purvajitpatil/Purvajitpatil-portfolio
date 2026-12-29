export const profile = {
  name: "Purvajit Suresh Patil",
  shortName: "Purvajit Patil",
  roles: ["Software Developer", "AI Enthusiast"],
  headline: "Building intelligent digital experiences.",
  intro:
    "I transform ideas into powerful web applications, intelligent systems and meaningful digital products.",
  email: "poorvjeet01@gmail.com",
  resume: "/resume.pdf",
  metadata: [
    { label: "Location", value: "India" },
    { label: "Focus", value: "Software Engineering / AI" },
    { label: "Status", value: "Open to opportunities" },
  ],
} as const;

export const socials = [
  { label: "GitHub", href: "https://github.com/purvajitpatil", handle: "purvajitpatil" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/purvajit-patil-2100b3241/", handle: "purvajit-patil" },
  { label: "LeetCode", href: "https://leetcode.com/poorvjeet01", handle: "poorvjeet01" },
  { label: "GeeksforGeeks", href: "https://auth.geeksforgeeks.org/user/poorvjeet01", handle: "poorvjeet01" },
] as const;

export const about = {
  title: ["Beyond", "the code."],
  lead: "Curiosity creates. Engineering brings it to life.",
  paragraphs: [
    "I'm Purvajit, an engineering student and developer passionate about building meaningful digital experiences.",
    "I enjoy exploring the intersection of software engineering, AI and product design. From interactive web applications to intelligent systems, I love transforming ideas into products that solve real problems.",
    "I believe great technology should not only work beautifully but also feel intuitive, thoughtful and memorable.",
  ],
  metadata: [
    { label: "Identity", value: "Developer" },
    { label: "Mindset", value: "Builder" },
    { label: "Interest", value: "Technology" },
    { label: "Mission", value: "Continuous evolution" },
  ],
  interests: ["Full-stack web applications", "Language models with checked answers", "Real-time systems", "Applied machine learning"],
  learning: ["ML infrastructure", "Distributed systems", "Applied AI"],
} as const;

export const beyond = [
  {
    title: "Philosophy",
    text: "Great technology should work beautifully, and it should also feel intuitive, thoughtful and memorable.",
  },
  {
    title: "How I learn",
    text: "In public, one day at a time. The first entry of my machine learning log reads: “I didn't build a model. I learned to ask the data what it's hiding.”",
    link: { label: "Read the log", href: "https://github.com/purvajitpatil/ML-LEARNING" },
  },
  {
    title: "How I solve problems",
    text: "Practice first. More than 480 problems on LeetCode and 650 on GeeksforGeeks, then the same habits in projects: define the failure, test it, and write down the limits.",
    link: { label: "LeetCode profile", href: "https://leetcode.com/poorvjeet01" },
  },
  {
    title: "Creative interests",
    text: "The place where engineering meets product design: interfaces that explain themselves, and software that says honestly what it does not know.",
  },
  {
    title: "Where I am heading",
    text: "Student research and software engineering internships in ML infrastructure, backend and applied AI.",
  },
] as const;
