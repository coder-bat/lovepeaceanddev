# lovepeaceanddev

Source for [lovepeaceand.dev](https://lovepeaceand.dev), the Love Peace and Dev studio site. Built with Astro, output is plain static files.

## Work on it

```
npm install
npm run dev        # local preview
npm run build      # static site in dist/
```

## Where things are

- `src/data/site.ts`: every price, service, FAQ, Stripe link and contact detail. Change business content here.
- `src/pages/`: one file per page.
- `src/styles/global.css`: the whole design (colours and fonts are the tokens at the top).
- `src/scripts/sky.ts`: the animated sunrise. `src/scripts/app.ts`: cursor, page cuts and other interactions.

## Deploying

Upload the contents of `dist/` to the web root. Keep the existing `/api/health-check.php` on the server: both forms post to it, and it is not part of this repo.

`npm run build:artifact` makes `preview-dist/`, a copy with relative URLs for sharing a design preview.
