# Hosting infrastructure

Terraform manages the ten hostnames attached to the `domhough-portfolio` Worker. Workers Builds still publishes the site itself: pushing to `main` runs Wrangler, which uploads `worker.js` and `public/`.

The five zones are only looked up, never managed, so Terraform cannot delete a domain. `prevent_destroy` stops a plan from detaching a hostname that is still in the configuration. It does not apply once the resource block itself is removed.

## First-time setup

You need Terraform 1.11 or later.

1. Create a private R2 bucket for the state: `npx wrangler r2 bucket create domhough-terraform-state`
2. Create an R2 API token limited to that bucket, with Object Read & Write.
3. Create a Cloudflare API token with Account > Workers Scripts > Edit and Zone > Zone > Read, covering all five zones.
4. Set these in your shell. Never commit them.

   ```sh
   export CLOUDFLARE_API_TOKEN=...
   export TF_VAR_account_id=...
   export AWS_ACCESS_KEY_ID=...        # from the R2 token
   export AWS_SECRET_ACCESS_KEY=...    # from the R2 token
   export AWS_ENDPOINT_URL_S3="https://$TF_VAR_account_id.r2.cloudflarestorage.com"
   ```

5. From this directory, run `terraform init`, then `terraform plan`.

The first plan must say **10 to import, 0 to add, 0 to destroy**. Stop if it shows anything else. An in-place change should be read before it is accepted. Then run `terraform apply`.

## After the first apply

1. Delete `imports.tf`.
2. Remove `routes` from `wrangler.json`, so that the hostnames are defined in one place. Keep `workers_dev` and `preview_urls` set to `false`. Wrangler only changes custom domains when `routes` lists some, so the next deploy leaves them attached.

From then on, run `terraform plan` and `terraform apply` here to change hostnames.
