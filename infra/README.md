# Hosting infrastructure

Terraform manages the ten hostnames attached to the `domhough-portfolio` Worker, and GitHub Actions runs it. Workers Builds still publishes the site itself: pushing to `main` runs Wrangler, which uploads `worker.js` and `public/`.

- **Pull request touching `infra/`:** the workflow validates the config and shows the plan on the run page.
- **Merge to `main`:** the workflow plans again and applies the result.
- **Any plan that deletes or replaces something** fails instead of applying.

The five zones are only looked up, never managed, so Terraform cannot delete a domain.

This repository is public, so plans and logs are public too. Keep private values, such as a personal email address, out of `.tf` files: pass them in as GitHub secrets through variables marked `sensitive`.

## First-time setup

This takes about 15 minutes. You will create one bucket and two tokens in Cloudflare, then save five values in GitHub. Cloudflare shows each token's secret only once, so add it to GitHub before closing the page. Never commit a token or paste it into a chat or pull request.

| Token name | What it is for | Made in |
| --- | --- | --- |
| `portfolio-terraform-state` | Reading and writing Terraform's state file | R2 |
| `portfolio-terraform` | Managing the Worker's hostnames | Account API tokens |

Both are **account** API tokens, not user API tokens, so they belong to the Cloudflare account rather than to a person's login. Leave any existing token alone: the site's own builds may be using it.

### 1. Create the state bucket

Terraform keeps a record of what it manages, called state, in this bucket.

1. Open [R2 object storage](https://dash.cloudflare.com/?to=/:account/r2/overview). If Cloudflare asks you to activate R2, do that first.
2. Select **Create bucket**.
3. Name: `domhough-terraform-state`. It must match exactly.
4. Location: **Automatic**. Don't choose a jurisdiction such as the EU, because those buckets use a different address from the one in the workflow.
5. Default storage class: **Standard**.
6. Select **Create bucket**. Don't turn on a public URL or connect a domain to it, because state should stay private.

### 2. Create the state token

1. Open [R2 object storage](https://dash.cloudflare.com/?to=/:account/r2/overview) again. Under **Account Details**, select **Manage** next to **API Tokens**.
2. Select **Create Account API token**.
3. Name: `portfolio-terraform-state`.
4. Permissions: **Object Read & Write**. The Admin options could also create and delete buckets, which Terraform doesn't need here.
5. Limit it to specific buckets and pick only `domhough-terraform-state`.
6. Select **Create Account API token**.
7. Keep the page open and copy the **Access Key ID** and **Secret Access Key** in step 4. You don't need the other values.

Cloudflare's guide: [R2 authentication](https://developers.cloudflare.com/r2/api/tokens/).

### 3. Create the Cloudflare token

Open [Account API tokens](https://dash.cloudflare.com/?to=/:account/settings/api-tokens), select **Create token**, and name it `portfolio-terraform`. Choose **Start from scratch** rather than a template.

A policy is a set of permissions plus what they apply to. This one token needs two policies:

| | Policy 1: account | Policy 2: zone |
| --- | --- | --- |
| Start with | **Account policy** | **Add policy**, then a zone policy |
| Scope | **Entire Account** | **Specified Domains**, then all five below |
| Permission | **Workers Scripts** | **Zone** |
| Access level | **Edit** | **Read** |
| Why | Attaches hostnames to the Worker | Looks up each domain's ID |

The five domains are `domhough.dev`, `domhough.com`, `domhough.co.uk`, `dominicrollasonhough.com` and `dominicrollasonhough.co.uk`.

- **Don't add a user policy.** Terraform never touches a personal profile.
- **Don't add** DNS, Zone Settings, Workers Routes or anything else. Zone > Read cannot change a domain.
- Workers Scripts > Edit covers every Worker in the account, not only this one. Cloudflare's narrower single-Worker permissions are not listed as accepted for managing hostnames.

Then:

1. Token expiration: **1 year**. The workflow will start failing when it expires, and you then make a new token. **No expiration** also works, but a leaked token would stay valid until you revoke it.
2. Client IP address filtering: leave empty. GitHub's servers don't use a fixed address.
3. Continue to the summary and check that it lists exactly the two policies above.
4. Select **Create token**. Keep the page open and copy the token in step 4. It starts with `cfat_`.

Cloudflare's guides: [Account API tokens](https://developers.cloudflare.com/fundamentals/api/get-started/account-owned-tokens/) and [permissions reference](https://developers.cloudflare.com/fundamentals/api/reference/permissions/).

### 4. Save the secrets in GitHub

Open [Actions secrets](https://github.com/DomHough/Portfolio/settings/secrets/actions) and select **New repository secret** for each of these:

| Name | Value |
| --- | --- |
| `R2_ACCESS_KEY_ID` | Access Key ID from step 2 |
| `R2_SECRET_ACCESS_KEY` | Secret Access Key from step 2 |
| `CLOUDFLARE_API_TOKEN` | The `cfat_` token from step 3 |

### 5. Save the account ID in GitHub

Do this last, because it switches the plan and apply job on.

1. Copy the account ID: in the [Cloudflare dashboard](https://dash.cloudflare.com/), press Cmd+K or Ctrl+K, type `Copy account ID` and select the result.
2. Open [Actions variables](https://github.com/DomHough/Portfolio/settings/variables/actions). This is the **Variables** tab, not Secrets.
3. Select **New repository variable**. Name: `CLOUDFLARE_ACCOUNT_ID`. Value: the account ID.

GitHub's guides: [secrets](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions) and [variables](https://docs.github.com/actions/learn-github-actions/variables).

### 6. Check the first plan

1. Open the [Terraform workflow](https://github.com/DomHough/Portfolio/actions/workflows/terraform.yml), select the latest run for the pull request, then **Re-run all jobs**.
2. Read the plan on the run's summary page. It must say **10 to import, 0 to add, 0 to destroy**. Stop if it shows anything else, and read any in-place change before accepting it.
3. Merge the pull request. Merging applies the plan.

## After the first apply

In a follow-up pull request:

1. Delete `imports.tf`.
2. Remove `routes` from `wrangler.json`, so that the hostnames are defined in one place. Keep `workers_dev` and `preview_urls` set to `false`. Wrangler only changes custom domains when `routes` lists some, so the next deploy leaves them attached.
