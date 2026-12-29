export type TimelineEntry = { date: string; kind: string; title: string; text: string; links?: { label: string; href: string }[] };

/* Education comes from the profile; the other dates are first public commits or merges on GitHub. */
export const timeline: TimelineEntry[] = [
  {
    date: "2024", kind: "Education", title: "B.E. in Information Technology",
    text: "Started at Bharati Vidyapeeth College of Engineering, University of Mumbai. Class of 2028.",
  },
  {
    date: "Jul 2025", kind: "Project", title: "A resume builder goes online",
    text: "ProResumeBuilder: ten live templates, AI feedback and PDF export in React.",
    links: [{ label: "View project", href: "/projects/proresumebuilder" }],
  },
  {
    date: "Sep 2025", kind: "Machine learning", title: "First public model notebook",
    text: "A notebook that prepares a CSV file and compares six classification models with scikit-learn.",
    links: [{ label: "Repository", href: "https://github.com/purvajitpatil/LogisticRegressionmodelcodeveda" }],
  },
  {
    date: "Spring 2026", kind: "Software", title: "Full-stack foundations",
    text: "A hospital system on Spring Boot and MySQL, then a library system on Node.js, Express and React.",
    links: [
      { label: "Hospital", href: "https://github.com/purvajitpatil/HospitalMangment" },
      { label: "Library", href: "https://github.com/purvajitpatil/Library-Management-System" },
    ],
  },
  {
    date: "Jul 2026", kind: "AI", title: "Language models in a real workflow",
    text: "Velora AI reads business documents in five steps with LangGraph, and logs what it did.",
    links: [{ label: "View project", href: "/projects/velora-ai" }],
  },
  {
    date: "Aug 2026", kind: "Project", title: "WeatherGPT begins",
    text: "The largest project so far: weather, air quality, official warnings and an assistant that shows its sources.",
    links: [{ label: "View project", href: "/projects/weathergpt" }],
  },
  {
    date: "Sep 2026", kind: "Hackathon theme", title: "A Smart India Hackathon problem statement",
    text: "Smart Resort 360 was built for a problem statement on hospitality and guest experience.",
    links: [{ label: "View project", href: "/projects/smart-resort-360" }],
  },
  {
    date: "Oct 2026", kind: "MERN", title: "Real time on the MERN stack",
    text: "RideUp: live driver tracking with MongoDB, Express, React, Node.js and Socket.IO.",
    links: [{ label: "View project", href: "/projects/rideup" }],
  },
  {
    date: "Dec 2026", kind: "Open source", title: "First merge into MNE-Python",
    text: "A documentation fix accepted by the open-source toolkit for brain signals. TERVI and UE-Trust were published the same month.",
    links: [{ label: "Pull request 14700", href: "https://github.com/mne-tools/mne-python/pull/14700" }],
  },
];
