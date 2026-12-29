# Purvajit Patil: portfolio

A personal portfolio set in one long night: a full-screen film, huge type, four projects shown in their own scenes, a gallery you can throw, and nine case studies.

How it was designed: [reference analysis](docs/reference-analysis.md) and [visual analysis](docs/visual-analysis.md). How it was checked: [TESTING.md](TESTING.md).

`Next.js 16` `React 19` `TypeScript` `Tailwind CSS 4` `GSAP` `Lenis` `Lucide`

| Hero | Projects |
|---|---|
| ![Hero with the name over a rainy amber city](screenshots/hero.jpg) | ![Large project showcase](screenshots/projects.jpg) |

| Project page | Phone |
|---|---|
| ![Project page of WeatherGPT](screenshots/project.jpg) | <img src="screenshots/mobile.jpg" alt="Hero on a phone" width="240"> |

## Run it

You need Node.js 20.9 or later.

```bash
npm ci
npm run dev        # http://localhost:3000
```

| Command | Does |
|---|---|
| `npm run build`, `npm start` | Production build, and a server for it |
| `npm run lint`, `npm run typecheck` | Code checks |
| `npm test` | 29 browser checks against a running production build, see [TESTING.md](TESTING.md) |
| `node scripts/render-assets.mjs` | Makes `public/resume.pdf` and the social preview again |

`npm test` and the asset script need a browser: run `npx playwright install chromium` once, or set `CHROMIUM_PATH`.

## Settings

Copy `.env.example` to `.env.local`. On a host, set the same names in its dashboard.

| Name | Purpose | Without it |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Address in canonical links, sitemap and previews | The Vercel production domain, or localhost |
| `NEXT_PUBLIC_MEDIA_SET` | `original` or `preview`, see Pictures and films | `original` |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Contact form delivery through [Resend](https://resend.com). The sender needs a domain verified there | The form says that nothing was sent and offers a ready-written email |

## Change the content

| To change | Edit |
|---|---|
| Name, texts, links, email | `src/data/profile.ts` |
| Projects, their pages and the gallery | `src/data/projects.ts`, pictures in `public/images/projects/` |
| Technologies and favorite tools | `src/data/technologies.ts` |
| Background pictures and films | `src/data/media.ts` and `public/media/original/` |
| Resume | `resume/resume.html`, then the asset script. Or replace `public/resume.pdf` |

A new entry in `projects.ts` gets its own page, sitemap entry and preview.

## Structure

```
src/app            pages, contact endpoint, sitemap, robots, global styles
src/components     one folder per section, plus effects/ for motion, films, cursor and page transitions
src/data           all content, typed
src/hooks          useMotion (scoped, reverted GSAP), useFilm (lazy, pausable loops), useActiveSection
src/lib            GSAP setup, boot state, scrolling, contact rules
docs               design analysis
tests/run.mjs      browser checks
```

## How the motion works

- **GSAP** does everything: ScrollTrigger, SplitText, and Draggable with inertia, which loads only for the gallery. **Lenis** smooths the scroll on devices with a mouse; touch keeps its own.
- `useMotion` builds an animation when its section is near the screen and removes it on unmount. Content is visible without JavaScript.
- **One motif**: a slit of light that opens. The loader, the page transition and every large picture use it.
- **Reduced motion** turns off the boot screen, the films, parallax and text effects.
- The **boot counter** follows real work: page, fonts and the first picture. It ends after about 3 seconds at the latest, can be skipped, and shows once per visit.
- **Films** are muted, load shortly before they are needed and play only while visible. One button pauses all of them. The still picture stays if a film cannot load or data saver is on.

## Pictures and films

Everything in `public/media/original/` was made for this site: the scenes with an AI image tool in Figma, the hero film from one of them with traffic, haze, rain, wet floor and camera added in code. No film footage is in the repository. Project screenshots come from the project repositories.

`NEXT_PUBLIC_MEDIA_SET=preview` reads the same file names from `public/media/preview/` instead. That folder is git-ignored and meant for private mock-ups with other footage. Do not deploy it, unless you own the rights to what is in it.

## Deploy

On Vercel, import the repository. `vercel.json` sets the framework to Next.js. Add the settings above and deploy. Any host that runs Node.js works with `npm run build` and `npm start`.
