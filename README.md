# Purvajit Patil: portfolio

**Source of my personal website.** A single page with my projects, skills and coding profiles, and animations written without a UI library.

`React 18` `Vite` `Three.js` `CSS`

## Features

- Moving aurora background drawn with Three.js.
- Magnetic buttons, tilting cards, and text that reveals or unscrambles, each as a small reusable component.
- Content kept apart from the layout, in `src/data`.

## Run it

You need Node.js 18 or later.

```bash
git clone https://github.com/purvajitpatil/Purvajitpatil-portfolio.git
cd Purvajitpatil-portfolio
npm install
npm run dev
npm run build     # production version in dist/
```

## Change the content

| File in `src/data` | Shows |
|---|---|
| `projects.jsx` | Project cards and links |
| `skills.js` | Skills by group |
| `profiles.jsx` | GitHub, LinkedIn and coding profiles |
| `stats.js`, `ticker.js`, `nav.js` | Numbers, moving text, menu |

The resume button opens `/resume.pdf`, so put the file at `public/resume.pdf`.

## Contact

[GitHub](https://github.com/purvajitpatil) · [LinkedIn](https://www.linkedin.com/in/purvajit-patil-2100b3241/) · poorvjeet01@gmail.com
