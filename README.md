# Youssef Saoud: portfolio

Personal portfolio of Youssef Saoud, Java full stack developer. Angular 22 (standalone components, signals), prerendered to static HTML and hosted on Cloudflare Pages at https://youssefsaoud.pages.dev.

## Pages

- `/`: homepage (work, experience, writing, contact)
- `/work/orqestra/`, `/work/ecommerce-checkout/`, `/work/dev-job-radar/`: project case studies
- `404.html`: not-found page, written by the packaging script

Every route is prerendered at build time, so each page works on direct load without a server.

## Requirements

Node 24.15 or newer. The Angular CLI refuses older versions. With [fnm](https://github.com/Schniz/fnm):

```sh
fnm use 24
```

## Run locally

```sh
npm ci
npm start
```

The dev server runs at http://localhost:4200.

## Test

```sh
npm test -- --watch=false
node --test scripts/pages-seo.test.mjs
```

The first command runs the Angular/Vitest specs. The second checks the SEO tags and sitemap the packaging script generates.

## Build

```sh
npm run build
```

The output goes to `dist/youssef-portfolio/`. The `browser/` folder holds the prerendered pages.

## Deploy to Cloudflare Pages

1. Set the production origin, once, in `deployment/site-config.json`:

   ```json
   { "productionOrigin": "https://youssefsaoud.pages.dev" }
   ```

   Or set `PRODUCTION_ORIGIN`, or pass `--origin https://youssefsaoud.pages.dev`. The script uses it for canonical URLs, Open Graph URLs and the sitemap, and it rejects local or preview hosts.

2. Package the site:

   ```sh
   npm run package:cloudflare
   ```

   This builds a static production version, writes per-page titles, descriptions and Open Graph tags, and adds `sitemap.xml`, `robots.txt`, `_headers`, `_redirects` and `404.html`. It then zips `dist/youssef-portfolio/browser` into `cloudflare-deploy.zip`.

3. Upload, with either option:
   - In the Cloudflare dashboard, go to Workers & Pages, open the project, choose Create deployment, and drop in `cloudflare-deploy.zip`.
   - From the command line, run `npx wrangler pages deploy dist/youssef-portfolio/browser --project-name <your-pages-project> --branch main`. Wrangler is already a dev dependency.

4. Check the live site:
   - `/`
   - each `/work/...` page
   - `/assets/youssef-saoud-cv.pdf`
   - `/sitemap.xml`
   - an unknown path, which should show the 404 page

## Where things live

- `src/app/app.*`: shell (header, footer, sticky Email me) and homepage
- `src/app/case-study.*`: case-study page template
- `src/app/case-studies.ts`: case-study content
- `src/app/case-study-seo.ts`: case-study titles and descriptions. Keep these in step with `scripts/pages-seo.mjs`.
- `src/app/architecture-flow.*`: the Orqestra request-flow diagram
- `public/assets/`: images, icons and the CV
- `scripts/prepare-cloudflare.mjs`, `scripts/zip-static.mjs`: production build, per-page SEO and the Cloudflare zip
- `scripts/pages-seo.mjs`: per-page titles, descriptions, canonical URLs and Open Graph images
- `scripts/render-diagrams.mjs`, `scripts/render-og-image.mjs`: render the case-study diagrams and the homepage share image with Playwright
