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
] as const;

/** Facts from the GitHub profile, public commit history and linked accounts. */
export const resume = [
  {
    label: "Education", title: "B.E. in Information Technology", note: "2024 to 2028",
    text: "Bharati Vidyapeeth College of Engineering, University of Mumbai.",
  },
  {
    label: "Open source", title: "MNE-Python", note: "December 2026",
    text: "A documentation fix merged into the open-source toolkit for brain signals.",
    link: { label: "Pull request 14700", href: "https://github.com/mne-tools/mne-python/pull/14700" },
  },
  {
    label: "Practice", title: "480+ on LeetCode, 650+ on GeeksforGeeks", note: "Ongoing",
    text: "Data structures and algorithms, solved in public.",
    link: { label: "LeetCode profile", href: "https://leetcode.com/poorvjeet01" },
  },
  {
    label: "Looking for", title: "Research and software internships", note: "Open now",
    text: "ML infrastructure, backend and applied AI.",
  },
] as const;
