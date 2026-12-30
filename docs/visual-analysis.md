# Visual analysis of the moodboard film

The uploaded compilation (3840 × 2160, HDR, 241 seconds) was analysed on a private machine: one frame every three seconds, cut detection, and colour statistics. Only the principles are written down here. No frame, clip, sound, logo or character of the film is in this repository.

## Measurements

| Property | Value | Consequence |
| --- | --- | --- |
| Mean brightness | 0.30 of full range | Backgrounds stay dark, also where they glow |
| Near-black pixels | 28% | Text can stand in real darkness instead of on boxes |
| Warm hues | 18% | Amber is a light source, not a fill colour for the interface |
| Teal and blue | 17% | Kept for single scenes and for "live" states |
| Neutral | 27% | Text and surfaces are warm greys, not pure white |
| Shot length | 1.7 seconds, hard cuts | Colour worlds change at once, from scene to scene |

## Principles, and where they are used

1. **One colour field per scene.** A place is entirely orange, or entirely teal, or entirely grey. Every scene commits to one: orange in the opening, the second shot and the closing, dark amber in About, storm grey for WeatherGPT, gold on black for TERVI, cold blue for UE-Trust, gold light on water for Smart Resort 360, blue and pink in the street of the contact scene.
2. **A tiny person against something enormous.** The second shot pulls back until the figure of the opening is tiny under the ruins, and UE-Trust, Smart Resort 360 and the project list each hold one lone figure. The type is given the same treatment: huge name, small sentence.
3. **Backlight through haze.** Depth comes from layers that get paler with distance. The figure is a dark shape in front of the light, and the name stands in the haze behind it. The gradients darken only the side where text stands.
4. **Light as a slit or a slab.** Windows, doors and roof openings are hard shapes of light in the dark. This became the way scenes change: a slit, a shutter or an iris with a line of light on its edge. The loader and the page transition use the same slit.
5. **Strict one-point perspective.** Halls and stairs lead to the centre. The camera moves along that axis, towards one point in each picture. Project screens lie back and stand up as they arrive.
6. **Empty space is the luxury.** Most frames are two thirds nothing. Each project has the screen for itself first, with only its name. The gallery and the list of tools are plain black.
7. **Slow camera.** The camera is locked or drifts. Here the scroll drives it with a soft delay, and nothing bounces.
8. **Weather as texture.** Rain, dust and snow are fine and low in contrast. They live inside the films, not on top of the interface. One thin layer of grain lies over everything.
9. **Neon is rare.** It appears small and far away. In the interface, cyan is limited to focus rings, the "Live" mark and the success message of the form. The one pink light belongs to the contact scene.

## Balance

Target: 65% black and charcoal, 20% amber and orange, 10% white and grey, 5% cyan and blue. Measured on thirteen screens at desktop size: 56%, 28%, 8% and 7%, plus a trace of pink. How it was measured is in TESTING.md.

## Media sets

All pictures and films of the scenes are named in `src/data/media.ts`, with the point the camera moves towards.

- `footage`: real film footage from Pexels in 4K, under a license that allows use on a public site. Chosen for the colours, the fog and the scale of the look described above, then cut and graded to one common look. What the site shows. The sources are in [FOOTAGE.md](../FOOTAGE.md).
- `original`: artwork made for this site with an image model, extended and combined, and set in motion in code (dust, rain, water, lights, a coat in the wind). The first public version, kept to go back to.
- `preview`: a git-ignored folder with the same file names. It lets the owner look at the design with other footage in private. It must not be committed or deployed, because the rights to such footage belong to its studio.
