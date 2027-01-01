# Hosting infrastructure

Terraform manages the ten hostnames attached to the `domhough-portfolio` Worker, and GitHub Actions runs it. Workers Builds still publishes the site itself: pushing to `main` runs Wrangler, which uploads `worker.js` and `public/`.

- **Pull request touching `infra/`:** the workflow validates the config and shows the plan on the run page.
- **Merge to `main`:** the workflow plans again and applies the result.
- **Any plan that deletes or replaces something** fails instead of applying.

The five zones are only looked up, never managed, so Terraform cannot delete a domain.

This repository is public, so plans and logs are public too. Keep private values, such as a personal email address, out of `.tf` files: pass them in as GitHub secrets through variables marked `sensitive`.

## First-time setup

1. Create a private R2 bucket called `domhough-terraform-state` in the Cloudflare dashboard.
2. In R2's API token page, create an **account** API token limited to that bucket, with Object Read & Write.
3. In Manage account > Account API tokens, create a second **account** API token with Account > Workers Scripts > Edit and Zone > Zone > Read, covering all five zones. Leave any existing token alone: the site's own builds may be using it.
4. In the repository's Settings > Secrets and variables > Actions, add these secrets:

   | Secret | Value |
   | --- | --- |
   | `CLOUDFLARE_API_TOKEN` | The token from step 3 |
   | `R2_ACCESS_KEY_ID` | From the R2 token |
   | `R2_SECRET_ACCESS_KEY` | From the R2 token |

5. Last, add the **variable** `CLOUDFLARE_ACCOUNT_ID`. This switches the plan and apply job on; until then it is skipped.
6. Re-run the Terraform workflow on the pull request. The plan must say **10 to import, 0 to add, 0 to destroy**. Stop if it shows anything else, and read any in-place change before accepting it. Merging applies it.

## After the first apply

In a follow-up pull request:

1. Delete `imports.tf`.
2. Remove `routes` from `wrangler.json`, so that the hostnames are defined in one place. Keep `workers_dev` and `preview_urls` set to `false`. Wrangler only changes custom domains when `routes` lists some, so the next deploy leaves them attached.
