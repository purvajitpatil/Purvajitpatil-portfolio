/**
 * Every atmosphere picture and film on the site, in one place.
 *
 * "footage" is real film footage under the Pexels license, put together and graded for this portfolio. FOOTAGE.md names every source. The site shows this set.
 * "original" is artwork made for this portfolio. NEXT_PUBLIC_MEDIA_SET=original brings it back.
 * "preview" is a git-ignored folder with the same file names, for private mock-ups with other footage.
 * Nothing else in the code changes with the set.
 */
export type SceneName =
  | "hero" | "gate" | "about" | "city" | "weather" | "finance" | "trust" | "resort" | "records" | "resume" | "tech" | "cockpit" | "contact" | "footer"
  | "corridor" | "ride";
export type Point = readonly [x: number, y: number];
export type Centre = string | readonly [wide: string, phone: string];
/** A part of a frame, in pixels of 2560 x 1440, or of 1080 x 2160 for phones held upright. */
export type Part = readonly [left: number, top: number, width: number, height: number];
type Scene = {
  /** Another scene whose files are used, framed differently. */
  file?: SceneName;
  /** There is a loop next to the still. */
  video?: boolean;
  /** The film comes to rest on its last frame instead of looping. */
  once?: boolean;
  /** Larger loops next to the one in 1920 x 1080. */
  sizes?: readonly ("1440p" | "4k")[];
  /** Its colours from top to bottom. They fill the scene until the picture has arrived. */
  tone: readonly [string, string, string];
  /** object-position when the picture is cropped */
  focus: string;
  /** what the camera moves towards, as a share of the picture */
  aim: Point;
  /** A second layer with only the figure: a still on a transparent ground and a loop on white. It lets type stand behind the figure. The files show only this part of the frame. */
  figure?: { wide: Part; phone: Part };
  /** Size and offset of the picture, as shares of the screen, when the frame is wider than the shot needs. */
  box?: { size: number; x: number; y: number };
  /** There are files with "-m" for phones held upright. Their own aim and match, because the frame is another one. */
  phone?: { aim: Point; match?: number };
  /** Centre of the iris through which the scene opens, as a share of the screen. Phones can have their own. */
  iris?: Centre;
  /** The figure of the scene before is this many times larger, so that a cut can fall on the same size. */
  match?: number;
  /** The scene on the other side of the cut shows the same performance of the same figure. Both films run in step then, and both cameras move as one during the cut, so that only the place around the figure changes. */
  twin?: SceneName;
  /** How far the large title of a project stands above the middle, so that it leaves the figure free. Shares of the height, for wide screens and for phones. */
  lift?: readonly [wide: number, phone: number];
  /** The figure stands in the middle of the frame, so the type goes to the left. */
  aside?: boolean;
};

type MediaSet = "footage" | "original" | "preview";
const chosen = process.env.NEXT_PUBLIC_MEDIA_SET;
export const mediaSet: MediaSet = chosen === "preview" || chosen === "original" ? chosen : "footage";
/** Screens that get the "-m" files. */
export const PHONE = "(max-width: 640px) and (orientation: portrait)";

const loop = { video: true } as const;
const film = { video: true, sizes: ["1440p", "4k"] } as const;
const clip = { video: true, sizes: ["4k"] } as const;
const sets: Record<MediaSet, Record<SceneName, Scene>> = {
  original: {
    hero: { ...loop, sizes: ["1440p"], tone: ["#c26113", "#a64e0d", "#8c3706"], focus: "50% 50%", aim: [0.617, 0.58], box: { size: 1.16, x: -0.09, y: -0.12 }, figure: { wide: [1472, 576, 288, 512], phone: [592, 416, 400, 816] }, phone: { aim: [0.68, 0.37] } },
    gate: { ...loop, sizes: ["1440p"], tone: ["#9b360d", "#b5410c", "#733316"], focus: "62% 50%", aim: [0.62, 0.81], match: 4.7, aside: true, phone: { aim: [0.5, 0.5], match: 5.3 } },
    about: { ...loop, tone: ["#583c1b", "#5a3716", "#4f2e13"], focus: "6% 50%", aim: [0.12, 0.35] },
    city: { ...loop, tone: ["#3e4146", "#504745", "#312e34"], focus: "72% 50%", aim: [0.722, 0.46] },
    weather: { ...loop, tone: ["#1b211f", "#5a4930", "#2b271c"], focus: "62% 40%", aim: [0.5, 0.52], iris: "72% 46%" },
    finance: { ...loop, tone: ["#3c2f1f", "#4b3823", "#44311c"], focus: "49% 50%", aim: [0.488, 0.6], iris: "50% 56%", lift: [0.06, 0] },
    trust: { ...loop, tone: ["#1d2427", "#232b2e", "#262724"], focus: "62% 50%", aim: [0.655, 0.55], lift: [0.18, 0.1] },
    resort: { ...loop, tone: ["#614825", "#7b5b2b", "#5a401b"], focus: "76% 50%", aim: [0.758, 0.66], lift: [0.1, 0.06] },
    records: { ...loop, tone: ["#342312", "#442f17", "#312210"], focus: "50% 50%", aim: [0.5, 0.42], box: { size: 1.12, x: -0.12, y: -0.06 } },
    resume: { ...loop, tone: ["#3c2a16", "#412a14", "#462e12"], focus: "84% 50%", aim: [0.852, 0.72], iris: "73% 52%" },
    tech: { ...loop, tone: ["#262019", "#513722", "#18130f"], focus: "50% 50%", aim: [0.5, 0.44], iris: "50% 44%" },
    cockpit: { ...loop, tone: ["#040d13", "#18252b", "#121112"], focus: "88% 50%", aim: [0.78, 0.6], box: { size: 1.4, x: -0.4, y: -0.4 } },
    contact: { ...loop, tone: ["#112733", "#513754", "#4c3952"], focus: "65% 50%", aim: [0.648, 0.5], box: { size: 1.4, x: -0.4, y: -0.21 } },
    footer: { ...loop, tone: ["#c16113", "#9a490d", "#6e2a05"], focus: "14% 50%", aim: [0.2, 0.55], figure: { wide: [0, 352, 1024, 1088], phone: [0, 416, 1040, 1744] }, phone: { aim: [0.385, 0.3] } },
    corridor: { ...loop, tone: ["#342312", "#442f17", "#312210"], file: "records", focus: "12% 50%", aim: [0.17, 0.4], box: { size: 1.5, x: 0, y: -0.2 } },
    ride: { ...loop, tone: ["#262019", "#513722", "#18130f"], file: "tech", focus: "50% 50%", aim: [0.5, 0.44] },
  },
  footage: {
    hero: { ...film, tone: ["#e17101", "#ca4b01", "#921901"], focus: "50% 50%", aim: [0.61, 0.517], box: { size: 1.16, x: -0.09, y: -0.12 }, figure: { wide: [1432, 368, 256, 752], phone: [616, 416, 288, 832] }, twin: "gate", phone: { aim: [0.7, 0.387] } },
    gate: { ...film, tone: ["#d25101", "#be3d01", "#7d1701"], focus: "60% 50%", aim: [0.594, 0.832], match: 4.47, twin: "hero", aside: true, phone: { aim: [0.5, 0.548], match: 4.76 } },
    about: { ...film, tone: ["#191c1a", "#212522", "#333630"], focus: "40% 50%", aim: [0.4, 0.4], box: { size: 1.15, x: -0.12, y: -0.1 } },
    city: { ...film, tone: ["#ca761a", "#ac550d", "#a74e08"], once: true, focus: "45% 50%", aim: [0.45, 0.4] },
    weather: { ...film, tone: ["#96a599", "#4c5f5e", "#455d5f"], once: true, focus: "50% 40%", aim: [0.5, 0.36], iris: "50% 40%" },
    finance: { ...film, tone: ["#314748", "#374c4d", "#384e4f"], once: true, focus: "55% 45%", aim: [0.54, 0.42], iris: "54% 42%" },
    trust: { video: true, tone: ["#2d1923", "#3e2531", "#5b3f43"], once: true, focus: "52% 50%", aim: [0.53, 0.42], lift: [-0.23, -0.1] },
    resort: { ...film, tone: ["#72470e", "#5e3709", "#4f2b04"], once: true, focus: "54% 50%", aim: [0.545, 0.55], lift: [0.25, 0.14] },
    records: { ...film, tone: ["#5c350d", "#6b3909", "#643409"], once: true, focus: "55% 50%", aim: [0.58, 0.45] },
    resume: { ...film, tone: ["#693b0c", "#5e3209", "#341a05"], focus: "50% 50%", aim: [0.495, 0.42], iris: "50% 42%" },
    tech: { video: true, sizes: ["1440p"], tone: ["#48656a", "#597273", "#4f6563"], once: true, focus: "17% 50%", aim: [0.232, 0.32], iris: ["24% 32%", "41% 32%"] },
    cockpit: { ...film, tone: ["#3d5659", "#30444a", "#1c2b28"], once: true, focus: "50% 50%", aim: [0.44, 0.42] },
    contact: { ...film, tone: ["#182d31", "#143237", "#041215"], once: true, focus: "62% 50%", aim: [0.565, 0.52] },
    footer: { ...film, tone: ["#dd6501", "#c94301", "#931201"], focus: "14% 50%", aim: [0.172, 0.56], figure: { wide: [136, 192, 576, 1232], phone: [112, 480, 560, 1168] }, phone: { aim: [0.34, 0.49] } },
    corridor: { ...film, tone: ["#5c3b12", "#513817", "#120c04"], once: true, focus: "47% 50%", aim: [0.46, 0.45] },
    ride: { ...film, tone: ["#4e2814", "#794825", "#351c0e"], once: true, focus: "50% 50%", aim: [0.42, 0.6] },
  },
  preview: {
    hero: { ...clip, tone: ["#e88200", "#d55a00", "#8a0b01"], focus: "50% 50%", aim: [0.504, 0.52], box: { size: 1.36, x: -0.058, y: -0.17 }, figure: { wide: [1184, 512, 208, 448], phone: [536, 416, 336, 816] }, phone: { aim: [0.66, 0.373] } },
    gate: { ...clip, tone: ["#c55000", "#9a2c01", "#912001"], focus: "53% 50%", aim: [0.533, 0.66], match: 4.2, box: { size: 1.13, x: -0.07, y: 0 }, phone: { aim: [0.496, 0.51], match: 5.5 } },
    about: { ...clip, tone: ["#464a41", "#42483d", "#1a1e19"], focus: "44% 50%", aim: [0.42, 0.4] },
    city: { ...clip, tone: ["#bb6614", "#904001", "#592101"], focus: "40% 50%", aim: [0.3, 0.45] },
    weather: { ...clip, tone: ["#a4b4a3", "#395559", "#1d2d2e"], once: true, focus: "50% 40%", aim: [0.5, 0.35], iris: "50% 46%" },
    finance: { ...clip, tone: ["#1f3537", "#1f3538", "#273f42"], once: true, focus: "70% 40%", aim: [0.76, 0.24], iris: "72% 30%" },
    trust: { ...clip, tone: ["#60756e", "#283f44", "#0f2c3c"], focus: "52% 50%", aim: [0.22, 0.45] },
    resort: { ...clip, tone: ["#6e4308", "#592f02", "#4f2e02"], focus: "42% 50%", aim: [0.4, 0.36], lift: [0.25, 0.14] },
    resume: { ...clip, tone: ["#2a1302", "#9d5606", "#813f01"], once: true, focus: "48% 50%", aim: [0.492, 0.55], iris: "68% 37%", box: { size: 1.4, x: 0, y: -0.4 } },
    tech: { ...clip, tone: ["#546462", "#314e50", "#3b5959"], once: true, focus: "48% 50%", aim: [0.47, 0.25], iris: "48% 25%" },
    cockpit: { ...clip, tone: ["#677e78", "#2b4248", "#142a32"], focus: "70% 50%", aim: [0.78, 0.62] },
    contact: { ...clip, tone: ["#27454a", "#2b4548", "#111f25"], once: true, focus: "66% 50%", aim: [0.8, 0.5], box: { size: 1.3, x: -0.3, y: -0.2 } },
    footer: { ...clip, tone: ["#dd6901", "#9f2900", "#960d01"], focus: "22% 50%", aim: [0.27, 0.6], figure: { wide: [432, 288, 512, 1152], phone: [64, 400, 384, 832] }, phone: { aim: [0.24, 0.37] } },
    corridor: { ...clip, tone: ["#42331f", "#68461f", "#5f360d"], focus: "35% 50%", aim: [0.4, 0.45] },
    ride: { ...clip, tone: ["#d2cab0", "#909585", "#333a34"], once: true, focus: "55% 50%", aim: [0.6, 0.53] },
    records: { ...clip, tone: ["#4a3014", "#4d2a09", "#291302"], focus: "45% 50%", aim: [0.5, 0.6] },
  },
};

export const scene = (name: SceneName) => {
  const s = sets[mediaSet][name];
  const base = `/media/${mediaSet}/${s.file ?? name}`;
  const light = `${base}.mp4`;
  const mid = s.sizes?.includes("1440p") ? `${base}-1440p.mp4` : light;
  return {
    ...s,
    still: { wide: `${base}.webp`, phone: s.phone && `${base}-m.webp` },
    loop: { light, mid, uhd: s.sizes?.includes("4k") ? `${base}-4k.mp4` : mid, phone: s.phone && `${base}-m.mp4` },
    cutout: { still: `${base}-figure.webp`, loop: `${base}-figure.mp4`, stillPhone: `${base}-m-figure.webp`, loopPhone: `${base}-m-figure.mp4` },
  };
};

/** Where the authors of the footage are named. */
export const credits = mediaSet === "footage" ? "https://github.com/purvajitpatil/Purvajitpatil-portfolio/blob/cinematic-portfolio/FOOTAGE.md" : undefined;

export const portraitCaption = {
  original: "Original artwork, not a photo of me",
  footage: "Stock footage, not a photo of me",
  preview: "Film still, not a photo of me",
}[mediaSet];
