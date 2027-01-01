# Public addresses that forward to Dom's inboxes. The inboxes themselves are in
# the Worker's FORWARD_TO secret, because this repository and its logs are public.
locals {
  email_local_part = "hello"
}

# Turns on Email Routing, which adds Cloudflare's MX and SPF records.
resource "cloudflare_email_routing_dns" "site" {
  for_each = local.zones

  zone_id = data.cloudflare_zone.site[each.key].zone_id
}

resource "cloudflare_email_routing_rule" "site" {
  for_each = local.zones

  zone_id = data.cloudflare_zone.site[each.key].zone_id
  name    = "Forward ${local.email_local_part}@${each.key}"
  enabled = true

  matchers = [{
    type  = "literal"
    field = "to"
    value = "${local.email_local_part}@${each.key}"
  }]

  # A rule can only forward to one address, so the Worker forwards to both.
  actions = [{
    type  = "worker"
    value = [local.worker_name]
  }]

  depends_on = [cloudflare_email_routing_dns.site]
}
