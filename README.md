# Purvajit Patil: portfolio

A portfolio as a film you scroll through. Every scene fills the screen, the camera moves with the scroll, and the next scene opens on top of the last one. Four projects have a scene of their own, all ten have a case study, and projects, resume and contact stay one click away.

How it was designed: [reference analysis](docs/reference-analysis.md) and [visual analysis](docs/visual-analysis.md). How it was checked: [TESTING.md](TESTING.md).

`Next.js 16` `React 19` `TypeScript` `Tailwind CSS 4` `GSAP` `Lenis` `Lucide`

| Opening | Second shot: the camera pulls back |
|---|---|
| ![The name Purvajit Patil in orange fog, a man in a long coat standing in front of it](screenshots/hero.jpg) | ![I build software that shows its work, the same man small under tall towers](screenshots/introduction.jpg) |

| A project in its scene | Closing |
|---|---|
| ![WeatherGPT, large and phone-sized, over hills in low clouds](screenshots/projects.jpg) | ![The name again, behind the man seen from close up](screenshots/closing.jpg) |

| Project page | Phone |
|---|---|
| ![Project page of WeatherGPT](screenshots/project.jpg) | <img src="screenshots/mobile.jpg" alt="Opening on a phone" width="240"> |

More scenes are in [screenshots](screenshots).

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
| `npm test` | 51 browser checks against a running production build, see [TESTING.md](TESTING.md) |
| `node scripts/render-assets.mjs` | Makes the social preview again |

`npm test` and the asset script need a browser: run `npx playwright install chromium` once, or set `CHROMIUM_PATH`.

## Settings

Copy `.env.example` to `.env.local`. On a host, set the same names in its dashboard.

| Name | Purpose | Without it |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Address in canonical links, sitemap and previews | The Vercel production domain, or localhost |
| `NEXT_PUBLIC_MEDIA_SET` | `footage`, `original` or `preview`, see Pictures and films | `footage` |
| `WEB3FORMS_KEY` | Contact form delivery through [Web3Forms](https://web3forms.com), free for 250 messages a month. The key belongs to a mailbox and is no secret | The live site uses [FormSubmit](https://formsubmit.co), which needs no key but is slow. It delivers after the owner of the mailbox has pressed the link in its first email. Elsewhere the form says that nothing was sent |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Contact form delivery through [Resend](https://resend.com). The sender needs a domain verified there | One of the services above |

## Change the content

| To change | Edit |
|---|---|
| Name, texts, links, email | `src/data/profile.ts` |
| Projects, their pages and the gallery | `src/data/projects.ts`, pictures in `public/images/projects/` |
| Results, code, tests and decisions of the four main projects | `src/data/evidence.ts`. Numbers and code come from the repositories at a fixed commit |
| Short version without films, `/short` | `src/app/short/page.tsx`, made of the same data |
| Technologies and favorite tools | `src/data/technologies.ts` |
| Menu and chapters | `src/data/navigation.ts` |
| Pictures and films, and what the camera moves towards | `src/data/media.ts` and `public/media/` |
| Which projects have a scene, and how it opens | `src/components/projects/Projects.tsx` |
| Resume | `public/Purvajit-Patil-Resume.pdf`, and the same facts for the page under `resume` in `src/data/profile.ts`. The public file leaves out the phone number |

A new entry in `projects.ts` gets its own page, sitemap entry and preview.

## Structure

```
src/app            pages, contact endpoint, sitemap, robots, global styles
src/components     one folder per section, and
  effects/         scenes (Act, Backdrop), pictures and films (Scene), text effects, cursor, page transition
  loader/          boot screen
  navigation/      menu, chapter bar, sound button
src/data           all content, typed
src/hooks          useMotion (scoped, reverted GSAP), useFilm (films that load late and can be paused), useSound, useActiveSection
src/lib            camera, cuts, figure in front of the type, sound, scrolling, keeping the place, boot, contact rules
docs               design analysis
tests/run.mjs      browser checks
```

## How the film works

- **Scenes.** `Act` holds the screen while a GSAP timeline moves the camera and the text. The timeline is counted in screens of scrolling, so it reads like a shot list. `Backdrop` is a place that stays while ordinary content scrolls over it: the project list, the favorite tools and contact.
- **Cuts.** The next scene lies on top of the last one and opens as a slit, a shutter, an iris or a dissolve (`src/lib/cut.ts`).
- **Camera.** `media.ts` says for each picture what the camera moves towards. The second shot begins on the figure of the first, in the same place and size, and pulls back.
- **The figure in front of the name.** The opening and the closing have a second layer with only the figure: a transparent still, then a second film whose white ground a few lines of WebGL take away. Both files are cut to the size of the figure. Browsers do not share a video format with transparency.
- **Films** are muted, load shortly before they are needed, play only in the scene on the screen, and one button pauses them all. Computers get them in 1440p. 4K comes only after the first films have shown that the screen, the graphics card and the line have room for it. A film that waits for its data or loses pictures is followed by lighter ones, and a page that still does not run smoothly shows its stills. Phones held upright have their own cut of the opening, the second shot and the closing.
- **Stills first.** Without a graphics card, on a very slow line or with a data saver, the pictures stand still until somebody presses play. The choice lasts as long as the tab.
- **Smoothness.** Everything that moves is a finished picture that the graphics card only shifts, so the browser paints almost nothing while the page scrolls. The edge of a cut is a frame that grows, not a mask. Scenes are set up in quiet moments (`src/lib/idle.ts`) and drawn shortly before they open.
- **Watch it as a film.** A button on the first screen runs the page by itself (`src/lib/watch.ts`). It slows down where a scene can be read and stops at any touch, key or turn of the wheel.
- **Chapters.** The bar along the bottom edge shows how far the film has run, and opens each chapter.
- **Sound** is an original score made in the browser (`src/lib/sound.ts`): a chord for each scene, a deep swell on each cut, and wind that follows the scroll. It is off until somebody turns it on.
- **Boot screen.** Its counter follows real work: the fonts, the first picture, the page. It ends after about four seconds at the latest, can be skipped, and shows once per visit.
- **The place is kept** when the window changes, a phone is turned or the page is loaded again.
- **Without the film.** With reduced motion, without JavaScript, and in windows lower than 520 px, the same content is a row of ordinary sections. Visitors whose device asks for less motion can still start the film version on the first screen.

Lenis smooths the scroll on devices with a mouse. Touch keeps its own.

## Pictures and films

There are three sets with the same file names. `NEXT_PUBLIC_MEDIA_SET` chooses one when the site is built.

- **`footage`** is what the site shows: real film footage from Pexels in 4K, free to use on a public site. [FOOTAGE.md](FOOTAGE.md) names every video, its author and the license. All shots share one look. In the opening and the second shot, a man was cut out of one film and put into another. Both show him at the same moment, so that he stays exactly as he is while the place around him changes.
- **`original`** is the first public version, made for this site. The scenes began as pictures from an AI image tool. Code then extended and combined them and set them in motion: dust, rain, water, lights, a coat in the wind. To go back to it, set `NEXT_PUBLIC_MEDIA_SET=original` on the host and deploy again.
- **`preview`** is git-ignored and meant for private mock-ups with other footage. Do not deploy it, unless you own the rights to what is in it.

Pictures are stored in every width that screens ask for, in `public/pictures/`, so the host does not have to make them while a visitor waits. After a picture in `public/media/footage/`, `public/media/original/` or `public/images/projects/` was added or changed, run `npm run pictures` and commit the result. Once the page has loaded, `src/components/effects/Pictures.tsx` fetches the pictures of the later scenes.

| File | Holds |
|---|---|
| `name.webp`, `name.mp4` | The still, and the film that takes its place |
| `name-1440p.mp4` | The film for computers |
| `name-av1.mp4`, `name-1440p-av1.mp4`, `name-m-av1.mp4` | The same films as AV1, with about a third of the data, for machines whose graphics chip decodes it |
| `name-4k.mp4` | The film for strong computers with a large screen |
| `name-m.webp`, `name-m.mp4` | The cut for phones held upright |
| `name-figure.webp`, `name-figure.mp4` | Only the figure, cut to its size. `media.ts` says where it is in the whole picture |

Convert new films with the colour rules of HD video (BT.709). Otherwise the colours jump when a film takes the place of its still. One of the checks looks for that.

Pictures of WeatherGPT, TERVI, UE-Trust, Smart Resort 360, TDC Matchmaker and ProResumeBuilder were taken from the running projects. Those of Velora AI, RideUp and Pier Studio come from their repositories. Those of Document Copilot show its real front end with a sample conversation from a stand-in server.

## Deploy

On Vercel, import the repository. `vercel.json` sets the framework to Next.js. Add the settings above and deploy. Any host that runs Node.js works with `npm run build` and `npm start`.

Mind the traffic: a visit that goes through every scene loads up to 21 MB of film on a computer and 16 MB on a phone when the machine decodes AV1. Others load up to 67 MB and 35 MB, and about twice the 67 where 4K is played. The free plan of Vercel includes 100 GB a month (December 2026), which is about 1500 of the heavier visits on computers, or 4700 of the lighter.
