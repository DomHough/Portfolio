# Adopts the custom domains that Wrangler already created, looking up their IDs
# so that none have to be copied by hand. Delete this file after the first apply.
data "cloudflare_workers_custom_domains" "existing" {
  account_id = var.account_id
  service    = local.worker_name
}

import {
  for_each = {
    for domain in data.cloudflare_workers_custom_domains.existing.result :
    domain.hostname => domain.id if contains(keys(local.hostnames), domain.hostname)
  }

  to = cloudflare_workers_custom_domain.site[each.key]
  id = "${var.account_id}/${each.value}"
}
