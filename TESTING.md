# Testing report

Run on 29 December 2026 against a local production build (`next build`, `next start`), Chromium, Node.js 22.

## Automated checks

29 browser checks in [`tests/run.mjs`](tests/run.mjs), type check and lint: all pass.

| Area | Checked |
|---|---|
| Layout | 360, 390, 430, 768, 1024, 1440 and 1920 px, home and a project page: no sideways scroll, no missing pictures, every picture has an `alt`, no console or hydration errors |
| Boot screen | Runs, hands over to the hero, can be skipped |
| Hero film | Plays, pauses, and leaves the still picture when the video is blocked |
| Navigation | All links, the menu on a phone and in a narrow window, Escape, return to top, page transition, browser back |
| Projects | All nine pages answer with every section; an unknown address gives 404 |
| Gallery | Mouse drag with inertia, finger drag, pressing a neighbour, buttons and quick arrow keys; the selected picture rests in the middle; a drag is not a click |
| Technologies | Hover previews, a press keeps the choice, and the keyboard reaches the project links |
| Contact form | Validation, honest failure text with an email link, success text only after a success answer. The endpoint refuses bad JSON, bad fields, oversized bodies, bots, other content types and requests from other sites |
| Resume, cursor | Download as PDF, changes over project pictures |
| Accessibility | Skip link, visible focus, reduced motion, content without JavaScript |
| Search | Title, description, canonical link, preview image, structured data, sitemap, robots |

## Lighthouse 13

| Page | Performance | Accessibility | Best practices | SEO |
|---|:-:|:-:|:-:|:-:|
| Home, phone | 95 | 100 | 100 | 100 |
| Home, desktop | 100 | 100 | 100 | 100 |
| Project page, phone | 100 | 100 | 100 | 100 |
| Project page, desktop | 100 | 100 | 100 | 100 |

Measured on localhost with simulated phone speed. A hosted site will differ, and phone scores move by a few points between runs. The hero film (0.8 MB on phones, 3.4 MB on desktop) loads after the page.

Largest contentful paint on the home page: 1.5 to 3 s on the simulated phone, 0.3 s on desktop. Layout shift: 0.002.

## Three independent reviews

Three reviewers looked at the running site separately, and the findings were fixed before release.

| Reviewer | Main findings, now fixed |
|---|---|
| Creative director | Letters of the large name were clipped by their masks; two project screenshots looked like clutter; the gallery opened on a white page; two headlines competed |
| Senior UI engineer | Menu links did nothing in narrow desktop windows; films stayed off when the first visit was a project page; split headings broke their links; the keyboard could not reach some links; the contact endpoint accepted requests from other sites |
| Recruiter | Several technical claims were stronger than the code: who scores in UE-Trust, what the number checks in TERVI and WeatherGPT cover, which clauses Pier Studio cites. All were rewritten from the source. "Student, open to internships" is now on the first screen |

## Colour balance

Seven desktop screens, measured: 80% black and charcoal, 9% amber and orange, 8% neutral, 2% cyan and blue.

## Not tested

- Real email delivery. No Resend key was available, so delivery was tested with a stand-in answer.
- Safari, Firefox and physical phones.
- Five outside links that the test machine could not reach: LinkedIn, LeetCode, GeeksforGeeks, TDC Matchmaker and ProResumeBuilder. The GitHub and WeatherGPT links answered.

To check the outside links: `CHECK_LINKS=1 npm test "outside links"`.
