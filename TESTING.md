# Testing report

Run on 29 December 2026 against a local production build (`next build`, `next start`), Chromium, Node.js 22.

## Automated checks

26 browser checks in [`tests/run.mjs`](tests/run.mjs), type check and lint: all pass.

| Area | Checked |
|---|---|
| Layout | 360, 390, 768, 1024, 1440 and 1920 px, home and a project page: no sideways scroll, no missing pictures, every picture has an `alt`, no console or hydration errors |
| Boot screen | Runs, hands over to the hero, can be skipped |
| Hero film | Plays, pauses, and leaves the still picture when the video is blocked |
| Navigation | All six links, phone menu with Escape, back to top, page transition, browser back |
| Projects | All nine pages answer with every section; an unknown address gives 404 |
| Gallery | Mouse drag with inertia, finger drag, buttons, arrow keys; a drag does not open a link |
| Skills | Hover and keyboard focus |
| Contact form | Validation, honest failure text with an email link, success text only after a success answer. The endpoint refuses bad JSON, bad fields, oversized bodies and bots |
| Resume, sound, cursor | Download as PDF, off by default and toggles, changes over project pictures |
| Accessibility | Skip link, visible focus, reduced motion, content without JavaScript |
| Search | Title, description, canonical link, preview image, structured data, sitemap, robots |

## Lighthouse 13

| Page | Performance | Accessibility | Best practices | SEO |
|---|:-:|:-:|:-:|:-:|
| Home, phone | 95 | 100 | 100 | 100 |
| Home, desktop | 100 | 100 | 100 | 100 |
| Project page, phone | 92 | 100 | 100 | 100 |
| Project page, desktop | 100 | 100 | 100 | 100 |

Measured on localhost with simulated phone speed. A hosted site will differ, and phone scores move by a few points between runs. The hero film (0.6 MB on phones, 1.6 MB on desktop) loads after the page and is not part of the first load.

## Not tested

- Real email delivery. No Resend key was available, so delivery was tested with a stand-in answer.
- Safari, Firefox and physical phones.
- Five outside links that the test machine could not reach: LinkedIn, LeetCode, GeeksforGeeks, TDC Matchmaker and ProResumeBuilder. The GitHub and WeatherGPT links answered.

To check the outside links: `CHECK_LINKS=1 npm test "outside links"`.
