# GraphAlgo website

The GraphAlgo documentation site combines Python examples with interactive graph theory lessons. The [published distribution](https://pypi.org/project/graphalgo-library/) is **graphalgo-library**. Import it in Python as **graphalgo**. The library source and its issue tracker currently require repository access. Report website problems through [Website issues](https://github.com/Dharti-Raval/GraphAlgo-website/issues).

## Develop locally

Use Node.js 22, npm and Python 3.12 for the verification suite. Run these commands from the directory containing package.json.

```sh
npm ci
npm run dev
```

Visit http://localhost:3000. The default development base path is empty. Public environment settings are documented in .env.example. Leave contact fields empty to offer a local draft composer. Never put secrets in public settings.

## Verify changes

Use an isolated Python environment. Pin the release for reproducible comparisons.

```sh
python -m venv .venv
# Activate .venv/bin/activate or .venv\Scripts\Activate.ps1
python -m pip install graphalgo-library==0.1.0.dev1
npm run typecheck
npm run lint
npm test
python scripts/verify.py
npm run build
python scripts/check_export.py
npm start
```

The local static server serves the root-path build in out. The verification script imports every symbol in the API reference table and runs the Python snippets in fresh namespaces, comparing expected outputs where supplied. Only run trusted project content. The export checker resolves local assets, links, fragments, canonical URLs and sitemap entries.

## GitHub Pages

The production target is https://dharti-raval.github.io/GraphAlgo-website/. Set these environment variables for both build and export checks. In PowerShell use the following commands.

```powershell
$env:NEXT_PUBLIC_BASE_PATH = "/GraphAlgo-website"
$env:NEXT_PUBLIC_SITE_URL = "https://dharti-raval.github.io/GraphAlgo-website"
npm run build
python scripts/check_export.py
```

For the prefixed build, test Chrome with `npm install --no-save playwright-core@1.66.1` and `node scripts/browser.cjs`. Set CHANNEL to msedge to use Edge. The script serves out on loopback port 4389 during the run. Use Next Link with root-relative routes. Use withBasePath for raw local URLs and absoluteUrl for canonical metadata.

Pushes to main and manual runs of .github/workflows/deploy-pages.yml build and upload out, including .nojekyll. Enable Pages with GitHub Actions as the source on a repository with Pages access. Deployment is skipped when Pages is disabled. After enabling it, rerun the workflow and check the home page, a nested documentation URL, and playground on a fresh load. No external backend is required.

## Architecture and content

- Next.js 15 App Router exports static HTML and route data. React 19 and TypeScript provide local controls. Tailwind CSS, CSS variables, bundled Inter and Manrope fonts, Lucide icons and KaTeX provide the visual system.
- app contains routes, metadata, sitemap and theme styles. components contains reusable controls and SVG views. config contains release, navigation and contact settings.
- Edit content/docs.ts to add sections, code or parameter tables. Keep slugs stable. Register a new category before using it. lib/search.ts indexes the content when search opens.
- Add a verified entry in content/algorithms.ts with its module, symbol, graph assumptions, bounds, example and output. Add an animated trace in lib/algorithm-demos.ts and register its ID in lib/types.ts and GraphWorkbench. For a guided example without a demo ID, add the steps in WorkedTrace. Include regression tests for the final result.
- lib/lab.ts computes simple graph samples, graph statistics and playback frames. Lab.tsx handles dragging, keyboard movement and editing. The playground allows up to 12 vertices and one connection per unordered pair. In directed mode this restricts opposite arcs. Connectivity is weak for directed graphs. The binary adjacency matrix ignores weights. Dijkstra and Kruskal use the edge weights.
- GraphExplorer and lib/graph-math.ts handle undirected multigraphs separately. Loops contribute two to degree. Distance counts hops. Update both the formulas in content/matrices.ts and identity tests when changing conventions. All interactive demonstrations run in TypeScript.
- For a new release, inspect the PyPI wheel metadata, README, public exports and changelog. Update config/project.ts, the version references in content, workflow pin, scripts/verify.py and this guide. Check optional extras, update expected outputs only after verifying the mathematics, then run the full suite. Review social artwork in public/images, and only expose source or issue links after verifying public access.
## Cross-browser release checks

Run the browser suite against the Pages-prefixed export as described above. With playwright-core installed, run `node node_modules/playwright-core/cli.js install firefox webkit`. Set CHANNEL to firefox or webkit for those engines. The default is Chrome. Set LIVE to 1 to test the deployed site instead. The suite checks four viewport widths, search, the theme, workbench loading, interactive graphs, code copying and matrix selection. Only Chromium grants automated clipboard reading.

Run the Safari and Lighthouse workflow from Actions to check the public site in native Safari on a macOS runner. It also runs following a successful deployment workflow on main. Playwright WebKit provides a separate local engine check.
The Lighthouse job records three mobile homepage runs and publishes the individual JSON reports and median scores.
