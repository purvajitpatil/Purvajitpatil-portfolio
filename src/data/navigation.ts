export const navigation = [
  { label: "About", href: "/#about" },
  { label: "Projects", href: "/#projects" },
  { label: "Resume", href: "/#resume" },
  { label: "Short version", href: "/short" },
] as const;

/** Chapters of the bar along the bottom edge, in reading order. */
export const sections = [
  { id: "top", label: "Intro" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "resume", label: "Resume" },
  { id: "gallery", label: "Gallery" },
  { id: "technologies", label: "Technologies" },
  { id: "tools", label: "Tools" },
  { id: "contact", label: "Contact" },
] as const;
