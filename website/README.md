# Docs website

Next.js site that renders the markdown notes in the repo root. Notes are read at build time (`src/lib/content.ts`) and every page is prerendered, so edit the notes, not this folder.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Checks: `npx eslint src`, `npx tsc --noEmit`, `npx vitest run`.

## How notes become pages

- Top-level folders named `01-name` / `01_Name` are categories; sub-folders become sidebar groups.
- `README.md` maps to its folder's URL; the root `README.md` is the "Overview" page, other root notes go under "Reference".
- Images (`svg/png/jpg/webp/gif`) and `*.html` visualizations are served from `/content/<repo path>` and placed on the page that links them (or the nearest note).
- Sections listed in `HIDDEN_SECTIONS` and images in `IGNORED_IMAGES` (`src/lib/content.ts`) are left off the site.
- `CONTENT_DIR` overrides where notes are read from (default: the parent folder).

## Deploy

- **Vercel:** Root Directory = `website`. Set `NEXT_PUBLIC_APP_URL` to the live URL (used for canonical URLs, sitemap and Open Graph).
- **Docker** (build context is the repo root, because the notes live outside this folder):

  ```bash
  cd website
  NEXT_PUBLIC_APP_URL=https://your-domain docker compose up --build
  ```
