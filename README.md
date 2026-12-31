# WalkerGene Museum 行者基因博物館

A museum for one person's work: the software I write, the websites I made when I was learning, figures counted from my Git history, and a lab full of animations you can adjust. It speaks Traditional Chinese, English and Japanese.

![The entrance: a sphere of orbits with one numbered node per work](client/public/share.jpg)

| Hall | What is in it |
|---|---|
| Entrance | A globe of orbits. Each numbered node leads to one work |
| Works | A slanted wall of screenshots, filtered by category. Some works can be tried on the page |
| Early works | Two sites from a front-end course in 2018, restored to look and move as they did then, and two home page designs from the same time, *Crimson Construction* and *White Traces*, built for the first time in 2026 with four new pages each |
| Data room | Lines, commits and tests counted from Git, and a studio with one room per project |
| Effects lab | About a hundred animations in five groups, shown one at a time. Change the seed, move the sliders, copy the code |

The site opens in the *Thesis* look, black print on white paper: a turning wheel of small print, numbered sections, and a row of pixel travellers walking along the bottom. The button at the top right switches to five others. *Night museum* and *Day museum* are the building with its lights off and on. *Signal intercept* and *Satellite tracking* borrow the mood of computer screens in spy films, the first from the 1990s and the second from recent years. *Team board* is cream paper covered in colour-coded panels, with a ticker along the bottom. Its entrance is a wall of eight panels: a star map with one dot for every commit and a timeline to drag back through the weeks, and one panel per work showing what that work does.

## Getting started

You need Node 22.12 or later and pnpm.

```sh
cd client
pnpm install
pnpm dev        # http://localhost:3001
```

## Layout

```
client/               Next.js static site (TypeScript, Tailwind, shadcn/ui, next-intl)
  messages/           Interface text, one file per language. exhibits/ holds the lab's exhibits
  media/              Original images; `pnpm media` converts them into public/media
  src/app/            Pages. (museum) is the site itself, (restored) holds the old sites and the two designs
  src/app/looks/      Stylesheets of the looks other than night and day
  src/content/        Works, early works, photos, the lab's groups and their order, statistics
  src/effects/        Effect components. They know nothing about the pages and can be reused elsewhere
  src/refs/           Single-file pages laid out like the videos some effects came from
  public/refs/        The older single-file pages, plus the ones built from src/refs
  scripts/            Image and font conversion, CSP, effect comparison
  test/               Unit tests and browser tests
server/
  jobs/               Python: counts the data room's figures from local Git repositories
```

The site is plain static files and needs no backend. If one is needed later, the public API goes in `server/api` (Rust).

## Commands

Run these in `client/`.

| Command | What it does |
|---|---|
| `pnpm build` | Builds to `out/` and writes a CSP into every page |
| `pnpm preview` | Serves `out/` locally |
| `pnpm lint`, `pnpm typecheck`, `pnpm test` | Static checks and unit tests |
| `pnpm test:e2e` | Browser tests against `out/`, so build first. With `ALL_BROWSERS=1` they also run in Firefox and WebKit, the engine behind Safari |
| `pnpm media` | Converts new or changed images in `media/` |
| `pnpm photos` | Downloads the old sites' photos from Wikimedia Commons, checks each licence, then crops and converts them |
| `pnpm refs` | Packs each page in `src/refs/` into one HTML file. `pnpm dev` and `pnpm build` do this first |
| `pnpm fonts` | Rebuilds the Chinese and Japanese font subsets after headings or the Chaser page change |
| `pnpm share` | Takes a new link preview image of the entrance. Build first |
| `pnpm effects:compare` | Compares effects with the pages they came from, frame by frame. Only works on a machine that has those pages |

To update the data room, run this in the project root:

```sh
python3 server/jobs/collect_stats.py
```

It reads the local repositories listed in `server/jobs/projects.json` and writes only counts and dates. Commit messages, authors, file names and paths are left out.

## Adding a work

1. Put its screenshots in `client/media/` and run `pnpm media`.
2. Add a file in `client/src/content/works/` and list it in `index.ts` there. Text is needed in all three languages, and TypeScript reports any that is missing.
3. Add the repository's path at the same position in `server/jobs/projects.json` and run the statistics script.
4. For the *Team board* entrance, give it a colour, a place on the star map and a panel: `client/src/content/board.ts`, `client/src/components/board/PanelContent.tsx`, and a caption under `wall` in `messages/`.
5. Run `pnpm fonts` and `pnpm test`. If an image, a figure, a translation or a character is missing, a test says which.

## Adding an effect

1. Create `client/src/effects/<name>/` with three files. `types.ts` holds the parameters. `engine.ts` prepares the scene and draws one frame, using `defineSketch` for 2D or `defineShader` for WebGL. `index.tsx` turns it into a component with `createEffect`.
2. Take random numbers from `core/random.ts` only, so that a seed always draws the same picture.
3. Put it in one of the five groups in `src/content/exhibits.ts`, and add its icon, sliders and parameters to that group's file in `src/components/lab/specimens/`.
4. Write its name, its description and the words drawn in the picture in `messages/exhibits/`, in every language. The name of a new slider goes in `messages/`. Then run `pnpm fonts`. TypeScript or a test reports whatever is missing.
5. If it was taken from another page, add a case under `scripts/effects/cases/` and run `pnpm effects:compare <name>`.

An effect that belongs to one page only, such as those of the two designs and of the *Team board* entrance, skips steps 3 to 5.

`core/stage.ts` takes care of size, pixel ratio, pausing and cleaning up, so an engine only draws one frame. When a value eases towards a target, check `view.still`: with animations off, time does not advance and the value has to jump to the target.

## Reference pages

`/refs/index.html` lists the 26 videos behind the lab's effects and links to the page rebuilt from each, so the two can be compared. Four videos repeat earlier ones and share their pages; one is still to do. Nothing in the museum links there, and search engines are told to skip it. The first eleven pages came before the lab. The later ones are laid out like the video but drawn by the same engines as the lab, without React. Brands, accounts and project names are replaced, and the figures are made up.

To add one, create `client/src/refs/<name>/` with an `index.html` and a `page.ts`, mount effects with `mount` from `kit.ts`, list it in `src/refs/index.html` and run `pnpm refs`.

## Adding a look

1. Add its name to `THEMES` in `client/src/lib/themes.ts`, where the first one is the default, and its label and description under `nav.looks` in every language.
2. Create `client/src/app/looks/<name>.css` and import it in `globals.css`. Set every colour that the night look sets, both on `:root` and on `.dark`, which marks the display cases. A test compares them. A light look also goes into `LIGHT_THEMES`.
3. Add its thumbnail to `looks/menu.css`.

Decoration belongs in the stylesheet, which finds components by their `data-slot` attribute. The restored sites and the two designs keep their own colours in every look.

## Deployment

Put `client/out/` on any static host.

- If the site is not at the root of its domain, set `BASE_PATH` when building, for example `BASE_PATH=/walkergene pnpm build`.
- With `SITE_URL` set, every page links its other languages and a preview image, and `sitemap.xml` lists all pages.
- `out/_headers` holds the security headers for Cloudflare Pages and Netlify. GitHub Pages has no custom headers, so only the CSP inside each page applies there.
- The works that can be tried on the page are served from `ragnarokmin0714.github.io`. Host the museum on a different domain. On the same one, browsers treat both as one site, and the sandbox around the embedded work no longer keeps their data apart.
- Sites that may be embedded are listed in `DEMO_HOSTS` in `client/scripts/csp.mjs`.

## What stays out

- Other people's photos, articles and commercial fonts. The restored sites and the two designs use CC0 and public domain photos instead, and their notes say what was replaced.
- Names and portraits of the people in the 2018 team project. They appear only as code letters.
- Titles, logos, stills and on-screen wording from films.
- Trackers. The site contacts another one only after a visitor presses “Start” on a work.

## Credits

- Chinese and Japanese headings use subsets of Noto Serif TC and Noto Serif JP, under the SIL Open Font License 1.1. The licence text is in `client/public/fonts/OFL.txt`.
- The pages in `client/src/refs` embed Inter, JetBrains Mono and Instrument Serif, also under the SIL Open Font License 1.1.
- Photos come from Wikimedia Commons, all CC0 or public domain. Authors and sources are listed in `client/src/content/photos.json` and in the notes of each restored site and design.
- The coastlines on the orbit tracker and the satellite globe come from [Natural Earth](https://www.naturalearthdata.com/), which is in the public domain.
