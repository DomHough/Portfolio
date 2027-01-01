variable "account_id" {
  description = "Cloudflare account that owns the Worker and the domains."
  type        = string
}

locals {
  worker_name = "domhough-portfolio"

  zones = toset([
    "domhough.dev",
    "domhough.com",
    "domhough.co.uk",
    "dominicrollasonhough.com",
    "dominicrollasonhough.co.uk",
  ])

  # Every domain is served at its apex and at www. worker.js redirects
  # everything except domhough.dev to https://domhough.dev.
  hostnames = merge([
    for zone in local.zones : {
      (zone)        = zone
      "www.${zone}" = zone
    }
  ]...)
}

# The zones themselves are only looked up, so Terraform can never delete one.
data "cloudflare_zone" "site" {
  for_each = local.zones

  filter = {
    name    = each.key
    account = { id = var.account_id }
  }
}

resource "cloudflare_workers_custom_domain" "site" {
  for_each = local.hostnames

  account_id = var.account_id
  zone_id    = data.cloudflare_zone.site[each.value].zone_id
  hostname   = each.key
  service    = local.worker_name

  lifecycle {
    prevent_destroy = true
  }
}
