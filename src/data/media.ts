/**
 * Every atmosphere picture and film on the site, in one place.
 *
 * "original" is artwork made for this portfolio. It is committed and is what gets deployed.
 * "preview" is a git-ignored folder with the same file names, for private mock-ups with other footage.
 * Switch with NEXT_PUBLIC_MEDIA_SET=preview. Nothing else in the code changes.
 */
export type SceneName = "hero" | "about" | "weather" | "finance" | "resume" | "contact" | "footer";
type Scene = { video: boolean; focus: string; ratio?: string };

export const mediaSet = process.env.NEXT_PUBLIC_MEDIA_SET === "preview" ? "preview" : "original";

const sets: Record<"original" | "preview", Record<SceneName, Scene>> = {
  original: {
    hero: { video: true, focus: "74% 50%" },
    about: { video: false, focus: "50% 45%", ratio: "4 / 5" },
    weather: { video: false, focus: "50% 40%" },
    finance: { video: false, focus: "50% 40%" },
    resume: { video: false, focus: "50% 50%" },
    contact: { video: false, focus: "60% 50%" },
    footer: { video: false, focus: "76% 60%" },
  },
  preview: {
    hero: { video: true, focus: "50% 50%" },
    about: { video: true, focus: "47% 50%", ratio: "16 / 11" },
    weather: { video: true, focus: "50% 40%" },
    finance: { video: true, focus: "70% 40%" },
    resume: { video: true, focus: "46% 50%" },
    contact: { video: true, focus: "66% 50%" },
    footer: { video: true, focus: "22% 30%" },
  },
};

export const scene = (name: SceneName) => ({
  ...sets[mediaSet][name],
  poster: `/media/${mediaSet}/${name}.webp`,
  film: `/media/${mediaSet}/${name}.mp4`,
});

export const portraitCaption = mediaSet === "preview"
  ? "Film still, not a photo of me"
  : "Original artwork, not a photo of me";
