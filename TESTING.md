# Testing report

Run on 30 December 2026 against a local production build (`next build`, `next start`), Chromium 159, Node.js 22.

## Automated checks

60 browser checks in [`tests/run.mjs`](tests/run.mjs), type check and lint: all pass, with the real footage that the site shows. The checks also know the artwork set.

| Area | Checked |
|---|---|
| Layout | 360, 390, 430, 768, 1024, 1440 and 1920 px, home and a project page: no sideways scroll, no missing pictures, every picture has an `alt`, no console or hydration errors |
| Scenes | On a desktop and a phone, every scene opens fully and rests with its heading on the screen, and every link, button and field can be pressed there. In small windows (1366 × 625, 1024 × 600, 360 × 564) all text of a scene can be read |
| Place | Another window size, a phone that is turned and a reload keep the place in the film. Coming back to the tab does not move the page. Unknown addresses open at the top |
| Boot screen | Runs, hands over to the opening, can be skipped |
| Pictures | All pictures of the home page arrive without a scroll. A picture that fails gets a second try. Every size that a page can ask for exists |
| Films | Play, pause, and leave the still when the file is blocked. Only the scene on the screen plays. Phones get their own cut, computers the larger file, and the lighter one when it does not arrive. Machines that decode AV1 get those files, and the usual ones when one fails. The figure stands in front of the name, as a still and as a film, and exactly where it is in the picture behind it. The page runs as a film by itself, stops at a key or the wheel, and goes on. Every film starts in the colours of its still. The man of the opening stays as he is while the place around him changes. Without a graphics card, on a slow line and with a data saver the stills come first |
| Sound | Silent until somebody presses the button, then on and off |
| Navigation | All links, the chapter bar, the menu on a phone and in a narrow window, Escape, return to top, page transition, browser back |
| Projects | All ten pages answer with every section; an unknown address gives 404 |
| Evidence | The four main projects show method, results, limits, code, tests and decisions, and the links on their pages lead there on a phone |
| Short version | Resume, GitHub, LinkedIn and email on the first screen of a phone, four projects, no film, also without JavaScript |
| Gallery | Mouse drag with inertia, finger drag, pressing a neighbour, buttons and quick arrow keys. The selected picture rests in the middle and opens its project. A drag is not a click |
| Technologies | Hover previews, a press keeps the choice, and the keyboard reaches the project links |
| Contact form | Validation, honest failure text with an email link, success text only after a success answer. The endpoint refuses bad JSON, bad fields, oversized bodies, bots, other content types and requests from other sites |
| Resume | The PDF downloads and holds no phone number. The text rolls up to its last line while the buttons keep their place |
| Cursor | Changes over project pictures |
| Accessibility | Skip link, visible focus, a focused link brings its scene on the screen, reduced motion, low windows, content without JavaScript and without the stylesheet |
| Memory | Repeated trips between pages leave no elements or listeners behind |
| Search | On every page: its own title and description, canonical link, preview image, structured data, one main heading. Also sitemap, robots, and that unknown addresses are not indexed |

## Other browsers

The home page also ran in Firefox 162 and in WebKitGTK 2.52, which shares its engine with Safari. All main scenes were looked at with the footage, the films played from the first shot into the second, and nothing reported an error. Resizing, reloading and dragging the gallery were checked with the artwork, which runs on the same code.

Once a picture stayed black in WebKitGTK, while Firefox and it played 4K films at the same time on a machine without a graphics card. It did not happen again in about 100 further pictures.

## Lighthouse 13

| Page | Performance | Accessibility | Best practices | SEO |
|---|:-:|:-:|:-:|:-:|
| Home, phone | 90 to 97 | 100 | 100 | 100 |
| Home, desktop | 100 | 100 | 100 | 100 |
| Project page, phone | 99 | 100 | 100 | 100 |
| Project page, desktop | 100 | 100 | 100 | 100 |

Measured on localhost with simulated phone speed, with the footage. A hosted site will differ. Largest contentful paint: 0.9 s on the simulated phone, 0.2 s on desktop. Layout shift: 0.006 or less. A first visit loads about 0.5 MB before the films. These numbers are from before the pictures were stored in fixed sizes and loaded ahead, right after the page itself.

The test machine has no graphics card, so the home page showed its stills there, as it does on every such machine. On a computer with one, the first film loads after the page: about 1 MB on phones, 2.4 MB on computers. A visit that goes through every scene loads up to 67 MB of film on a computer, about 130 MB where 4K is played, and 35 MB on a phone. With AV1 it is 21 MB and 16 MB.

## Smoothness

Measured by scrolling through the whole home page in steps of 60 px, films playing, 1536 × 864 at 125%. The graphics card is emulated by the processor (4 cores), which makes every number many times larger than on a real computer. Only the comparison counts.

| Mean for one frame | Before | Now |
|---|:-:|:-:|
| Work of the graphics card | 361 ms | 104 ms |
| Work of the page | 190 ms | 32 ms |
| Time | 184 ms | 52 ms |

On a processor slowed down four times, the longest pause while scrolling fell from 183 ms to about 130 ms, and those that remain happen once. The rest of the time a new frame came every 17 to 33 ms.

## Reviews

Two AI agents reviewed the running film version and its code separately: one as creative director and recruiter, one as senior UI engineer. The main findings were fixed before release.

| Point of view | Main findings, now fixed |
|---|---|
| Creative director | The start stayed black for too long. Project titles covered the small figures that carry the scenes. The camera pulled back through haze that made the coat look see-through. The figure of the opening was poorly drawn and has been made again |
| Senior UI engineer | Resizing, turning a phone and reloading lost the place in the film. An address such as `/#2026` caused an error. The gallery kept its elements in memory after each visit. Long texts did not fit in small windows. Coming back to the browser tab could move the page |
| Recruiter | Nothing on the first screens could be checked. Each project now states one result, About has three facts, and the closing says "open to internships" with the email address. Product pictures showed empty or half-filled states and were taken again |

Found afterwards while measuring: drawing the figure's film without a graphics card took most of the processor, so such machines now start with the stills. A browser that has just been started underrates its line, so large screens got the smaller films. The films had been converted with the colour rules of older video, so orange scenes became about 5 percent brighter when a film took the place of its still. They were rendered again. All three have a check now.

## Colour balance

Thirteen desktop screens from the opening to the closing, measured: 56% black and charcoal (brightness below a quarter), 28% amber and orange, 8% neutral, 7% cyan and blue, less than 1% pink.

## Known limit

"Find in page" jumps to the right place, but the scene there can still be closed. Scrolling on opens it.

## Not tested

- Arrival of a real message in the mailbox. Web3Forms refuses requests from data centers, where the tests run, so this needs a message from an ordinary computer. The tests play the answers of the mail service.
- Safari itself, and physical phones and tablets.
- Computers with a graphics card. The films were drawn by software here.
- Five outside links that the test machine could not reach: LinkedIn, LeetCode, GeeksforGeeks, TDC Matchmaker and ProResumeBuilder. The GitHub and WeatherGPT links answered.

To check the outside links: `CHECK_LINKS=1 npm test "outside links"`.
