# Visual analysis of the moodboard film

The uploaded compilation (3840 × 2160, HDR, 241 seconds) was analysed on a private machine: one frame every three seconds, cut detection, and colour statistics. Only the principles are written down here. No frame, clip, sound, logo or character of the film is in this repository.

## Measurements

| Property | Value | Consequence |
| --- | --- | --- |
| Mean brightness | 0.30 of full range | Backgrounds stay close to black |
| Near-black pixels | 28% | Text can stand in real darkness instead of on boxes |
| Warm hues | 18% | Amber is a light source, not a fill colour for the interface |
| Teal and blue | 17% | Kept for one scene and for "live" states |
| Neutral | 27% | Text and surfaces are warm greys, not pure white |
| Shot length | 1.7 seconds, hard cuts | Colour worlds change at once, from section to section |

## Principles, and where they are used

1. **One colour field per scene.** A place is entirely orange, or entirely teal, or entirely grey. Every section with a picture commits to one: hero amber, About grey-green, WeatherGPT storm grey, TERVI blue-black, Resume amber, Contact teal, footer orange.
2. **A tiny person against something enormous.** The hero, About, Contact and footer each hold one lone figure. The type is given the same treatment: huge name, small sentence.
3. **Backlight through haze.** Depth comes from layers that get paler with distance. The gradients on the site darken only the side where text stands and leave the haze untouched.
4. **Light as a slit or a slab.** Windows, doors and roof openings are hard rectangles of light in the dark. This became the motif of the site: the loader, the page transitions and every large picture open from a vertical slit.
5. **Strict one-point perspective.** Halls and stairs lead to the centre. TERVI hangs on one axis, and project screens lie back and stand up as they arrive.
6. **Empty space is the luxury.** Most frames are two thirds nothing. Sections get one element at a time and wide black pauses.
7. **Slow camera.** The camera is locked or drifts. Films here run at less than half speed, pictures drift by a few percent, nothing bounces.
8. **Weather as texture.** Rain, dust and snow are fine and low in contrast. There is one thin layer of grain, and rain lives inside the film, not on top of the interface.
9. **Neon is rare.** It appears small and far away. Cyan is limited to focus rings and the "Live" mark.

## Balance

Target: 65% black and charcoal, 20% amber and orange, 10% white and grey, 5% cyan and blue. The measured share of the finished page is in TESTING.md. It is darker than the target, because the gallery, the technologies and the text pauses are pure black on purpose.

## Media sets

All atmosphere pictures and films are named in `src/data/media.ts`.

- `original`: artwork made for this site with an image model, and a film animated from it in code (traffic, fog, rain, wet floor, camera). Committed and used for every deployment.
- `preview`: a git-ignored folder with the same file names. It lets the owner look at the design with other footage in private. It must not be committed or deployed, because the rights to such footage belong to its studio.
