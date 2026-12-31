# Purvajit Patil: portfolio

**[purvajit.online](https://purvajit.online)**

My portfolio is a film you scroll through. Every scene fills the screen, the camera moves with the scroll, and the next scene opens on top of the last one. I am an IT engineering student looking for an internship in backend, ML infrastructure or applied AI.

[Watch it](https://purvajit.online) · [Short version without films](https://purvajit.online/short) · [Resume (PDF)](https://purvajit.online/Purvajit-Patil-Resume.pdf) · [LinkedIn](https://www.linkedin.com/in/purvajit-patil-2100b3241/) · [Email](mailto:poorvjeet01@gmail.com)

[![The name Purvajit Patil in orange fog, a man in a long coat standing in front of it](screenshots/hero.jpg)](https://purvajit.online)

`Next.js 16` `React 19` `TypeScript` `Tailwind CSS 4` `GSAP` `Lenis`

## Projects on the site

Each of the four main projects has a page with the method, the results, their limits, code and tests.

| Project | What it does | Result | Built with |
|---|---|---|---|
| **[WeatherGPT](https://purvajit.online/projects/weathergpt)**<br>[Code](https://github.com/purvajitpatil/weathergpt) | A weather app you can ask questions, and that shows where its numbers come from | Corrected temperature forecast: 1.77 °C off on average, 2.01 °C before. Tested at 153 stations that were not used for training | React, TypeScript, Node.js, PostgreSQL |
| **[TERVI](https://purvajit.online/projects/tervi)**<br>[Code](https://github.com/purvajitpatil/TERVI-Ai_Basedtradingbot) | Test a trading strategy with virtual money before you believe in it | On 200 random price paths, where nothing can be earned, none of the six strategies shows a profit that stands out from chance | Python, FastAPI, NumPy, TypeScript |
| **[UE-Trust](https://purvajit.online/projects/ue-trust)**<br>[Code](https://github.com/purvajitpatil/UE-Trust) | A trust score for every device on a 5G network | Macro F1 of 0.95 against 0.76 for hand-written rules, on simulated devices only | Python, XGBoost, SHAP, Go |
| **[Smart Resort 360](https://purvajit.online/projects/smart-resort-360)**<br>[Code](https://github.com/purvajitpatil/smart-resort-360) | Guests ask for something in the app, and it reaches the right person in time | 117 backend tests. In one, the same request is completed eight times at once, and only one try counts | Python, FastAPI, SQLAlchemy, React |

Six smaller ones:

- **[Document Copilot](https://purvajit.online/projects/document-copilot)** ([code](https://github.com/purvajitpatil/document-copilot)): questions about company filings, answered with the passage behind every claim.
- **[Velora AI](https://purvajit.online/projects/velora-ai)** ([code](https://github.com/purvajitpatil/Velora-AI)): sorts invoices, tickets, complaints and leads, and suggests the next step.
- **[RideUp](https://purvajit.online/projects/rideup)** ([code](https://github.com/purvajitpatil/rideup)): ride booking with live tracking, where only one driver can take a ride.
- **[Pier Studio](https://purvajit.online/projects/pier-studio)** ([code](https://github.com/purvajitpatil/pier-studio)): checks bridge piers against the design code and names the clause.
- **[TDC Matchmaker](https://purvajit.online/projects/tdc-matchmaker)** ([code](https://github.com/purvajitpatil/tdc-matchmaker-dashboard)): a dashboard for a matchmaker, with a score that shows its points.
- **[ProResumeBuilder](https://purvajit.online/projects/proresumebuilder)** ([code](https://github.com/purvajitpatil/bramhastra-resume-builder)): a resume editor with ten templates and a live preview.

## What it looks like

| A project in its scene | A project page |
|---|---|
| ![WeatherGPT, large and phone-sized, over hills in low clouds](screenshots/projects.jpg) | ![Project page of WeatherGPT](screenshots/project.jpg) |

| Evidence for a result | Closing |
|---|---|
| ![Table of test results of UE-Trust with their limits](screenshots/evidence.jpg) | ![The name again, behind the man seen from close up](screenshots/closing.jpg) |

More scenes, also on a phone, are in [screenshots](screenshots).

## What is in it

- **A film made of real footage.** The shots come from Pexels, share one look and are cut together with the scroll. A button plays the page by itself. [FOOTAGE.md](FOOTAGE.md) names every author.
- **Light where it can be.** The page needs less than half a megabyte before the first film. Films come in several sizes and formats, and slow devices get smaller ones or stills.
- **Readable without the film.** The same content works with reduced motion, without JavaScript, with a keyboard, and as a [short version](https://purvajit.online/short).
- **A contact form that does not pretend.** It says "delivered" only after the mail service has accepted the message.
- **60 browser checks** cover layout, scenes, films, links, form and accessibility. [TESTING.md](TESTING.md) also lists what was not tested.

How it is built: [how the site works](docs/how-it-works.md). How it was designed: [reference analysis](docs/reference-analysis.md) and [visual analysis](docs/visual-analysis.md).

## Run it

You need Node.js 20.9 or later.

```bash
git clone --depth 1 https://github.com/purvajitpatil/Purvajitpatil-portfolio.git
cd Purvajitpatil-portfolio
npm ci
npm run dev        # http://localhost:3000
```

| Command | Does |
|---|---|
| `npm run build`, `npm start` | Production build, and a server for it |
| `npm run lint`, `npm run typecheck` | Code checks |
| `npm test` | 60 browser checks against a running production build, see [TESTING.md](TESTING.md) |
| `npm run pictures` | Makes every size of the pictures and the share previews again after one was changed |
| `node scripts/render-assets.mjs` | Makes the social preview again |

`npm test` and the last script need a browser: run `npx playwright install chromium` once, or set `CHROMIUM_PATH`.

<details>
<summary><b>Settings</b></summary>

The site runs without settings. Only the contact form needs one to deliver messages from a copy. To change something, copy `.env.example` to `.env.local`. On a host, set the same names in its dashboard.

| Name | Purpose | Without it |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Address in canonical links, sitemap and previews. The first address, purvajitpatil.vercel.app, then leads to it, and each production build tells Bing about the pages (`scripts/indexnow.mjs`) | The Vercel production domain, or localhost |
| `NEXT_PUBLIC_MEDIA_SET` | `footage`, `original` or `preview`, see Pictures and films | `footage` |
| `WEB3FORMS_KEY` | Contact form delivery through [Web3Forms](https://web3forms.com), free for 250 messages a month. The key belongs to a mailbox and is no secret | The live site uses [FormSubmit](https://formsubmit.co), which needs no key but is slow. It delivers after the owner of the mailbox has pressed the link in its first email. Elsewhere the form says that nothing was sent |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Contact form delivery through [Resend](https://resend.com). The sender needs a domain verified there | One of the services above |

</details>

<details>
<summary><b>Change the content</b></summary>

| To change | Edit |
|---|---|
| Name, texts, links, email | `src/data/profile.ts` |
| Projects, their pages and the gallery | `src/data/projects.ts`, pictures in `public/images/projects/` |
| Results, code, tests and decisions of the four main projects | `src/data/evidence.ts`. Numbers and code come from the repositories at a fixed commit |
| Short version without films, `/short` | `src/app/short/page.tsx`, made of the same data |
| Titles and data for search engines | `src/lib/structured.ts`, and the date of the last change in `src/app/sitemap.ts` |
| Technologies and favorite tools | `src/data/technologies.ts` |
| Menu and chapters | `src/data/navigation.ts` |
| Pictures and films, and what the camera moves towards | `src/data/media.ts` and `public/media/` |
| Which projects have a scene, and how it opens | `src/components/projects/Projects.tsx` |
| Resume | `public/Purvajit-Patil-Resume.pdf`, and the same facts for the page under `resume` in `src/data/profile.ts`. The public file leaves out the phone number |

A new entry in `projects.ts` gets its own page, sitemap entry and preview.

</details>

<details>
<summary><b>Structure</b></summary>

```
src/app            pages, contact endpoint, sitemap, robots, global styles
src/components     one folder per section, and
  effects/         scenes (Act, Backdrop), pictures and films (Scene), text effects, cursor, page transition
  loader/          boot screen
  navigation/      menu, chapter bar, sound button
src/data           all content, typed
src/hooks          useMotion (scoped, reverted GSAP), useFilm (films that load late and can be paused), useSound, useActiveSection
src/lib            camera, cuts, figure in front of the type, sound, scrolling, keeping the place, boot, contact rules
docs               design analysis, how the site works
tests/run.mjs      browser checks
```

</details>

## Deploy

On Vercel, import the repository. `vercel.json` sets the framework to Next.js. Any host that runs Node.js works with `npm run build` and `npm start`. The films cause most of the traffic, see [the numbers](docs/how-it-works.md#traffic).
