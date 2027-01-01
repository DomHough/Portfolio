# Dominic Rollason-Hough

Source for [domhough.dev](https://domhough.dev). A static portfolio with project screenshots, an original SVG illustration and no client-side JavaScript.

## Local preview

Install Node.js 22 or later. Run `npm ci` and `npm test`. To preview the static files without production redirects, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory public` and visit http://127.0.0.1:8000.

## Deployment

Cloudflare Workers serves the files in `public/`. The Worker redirects alternate domains to the HTTPS canonical address while preserving paths and query strings. Domains and email forwarding are managed by Terraform in [`infra/`](infra/README.md). Run `npx wrangler deploy --dry-run` to check the bundle or `npm run deploy` from an authorised environment to publish it.
